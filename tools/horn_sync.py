"""Prepare a private review. No command in this module commits, pushes or deploys."""
import argparse
import copy
import difflib
import hashlib
import html
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile

from horn_source import ORIGIN, project, public_data, require

ROOT = Path(__file__).resolve().parents[1]
BASE = 'tools/horn-baseline.json'
SECTIONS = ('records', 'stories', 'people', 'hornRecords', 'hornTimeline', 'readingPaths', 'pairings')
LABELS = dict(records='Source', stories='Story', people='Profile', hornTimeline='Year',
              readingPaths='Reading path', pairings='Comparison')
DISPLAY = ['index.html', 'explorer.css', 'explorer.js', 'collections.js', 'portable.cjs', 'tests/check.cjs']
OMIT = object()


def digest(value):
    raw = json.dumps(value, sort_keys=True, ensure_ascii=False, separators=(',', ':'))
    return hashlib.sha256(raw.encode()).hexdigest()


def fingerprints(incoming):
    # No upstream quotes, images or unpublished content in the tracked baseline.
    return {table: {key: {field: digest(value) for field, value in fields(row).items()}
                    for key, row in sorted(rows.items())} for table, rows in incoming.items()}


def fields(row):
    return row if isinstance(row, dict) else {'row': row}


def baseline_text(state):
    return json.dumps(state, sort_keys=True, indent=2) + '\n'


def read_records(code):
    result = {}
    for name in SECTIONS:
        marker = 'const ' + name + ' = '
        require(code.count(marker) == 1, 'Unexpected records.js declaration')
        start = code.index(marker) + len(marker)
        value, end = json.JSONDecoder().raw_decode(code, start)
        require(code[end] == ';', 'Expected a plain JSON declaration')
        if name == 'hornTimeline':
            value = {v[0]: v for v in value}
        result[name] = value
    require(render_records(code, result) == code, 'Unrecognized local records format')
    return result


def render_records(code, data):
    for name in SECTIONS:
        marker = 'const ' + name + ' = '
        start = code.index(marker) + len(marker)
        _, end = json.JSONDecoder().raw_decode(code, start)
        value = data[name]
        if name == 'hornTimeline':
            value = [value[k] for k in sorted(value)]
        code = code[:start] + json.dumps(value, indent=2, ensure_ascii=False) + code[end:]
    return code


def editor_people():
    # These profiles are maintained in collections.js. Keep the Explorer's descriptions.
    return set('john catharine nanibala georgia hackett daniells white richards canon'.split())


def merge(local, base, upstream):
    """Three-way, field-level merge. A removal, collision or curated difference blocks release."""
    result = copy.deepcopy(local)
    events = []
    for table, rows in upstream.items():
        current, old = result[table], base[table]
        for key in sorted(set(old) - set(rows)):
            events.append(('Hold', table, key, 'Removed upstream', None, None))
        for key, row in rows.items():
            values = fields(row)
            if key not in old:
                collision = key in current or (table == 'people' and key in editor_people())
                if collision:
                    events.append(('Hold', table, key, 'Identifier already used', None, None))
                    continue
                item = copy.deepcopy(row)
                if table == 'records':
                    item['image'] = ''
                    result['hornRecords'].append(key)
                elif table == 'stories':
                    item['img'] = next((k for k in item['refs'] if result['records'].get(k, {}).get('image')), 'writing')
                elif table == 'readingPaths':
                    item['cover'] = 'writing'
                current[key] = item
                events.append(('Add', table, key, 'New item', None, item))
                continue
            for field in sorted(old[key].keys() | values.keys()):
                new = values.get(field, OMIT)
                previous = old[key].get(field)
                if new is not OMIT and digest(new) == previous:
                    continue
                target = fields(current[key]).get(field, OMIT) if key in current else OMIT
                changed_here = target is OMIT or digest(target) != previous
                blocked = (new is OMIT or key not in current or field == 'type' or
                           (changed_here and new != target and not (target is OMIT and previous is None)))
                status = 'Hold' if blocked else ('Aligned' if target == new else 'Update')
                events.append((status, table, key, field, None if target is OMIT else target,
                               None if new is OMIT else new))
                if not blocked:
                    if field == 'row':
                        current[key] = new
                    else:
                        current[key][field] = new
    return result, events


def describe(value):
    if value is None:
        return '—'
    if isinstance(value, dict):
        value = '\n'.join(f'{k} · {describe(v)}' for k, v in value.items())
    if isinstance(value, list):
        value = '\n'.join(value)
    return str(value)


def preview_link(table, key):
    prefix = {'records': 'source', 'stories': 'story', 'people': 'person',
              'hornTimeline': 'timeline', 'readingPaths': 'path', 'pairings': 'compare'}
    if table == 'pairings' and key == 'dean':
        return 'compare'
    return prefix[table] + '/' + key


def report(token, events, ready):
    esc = html.escape
    sections = []
    for action, table, key, field, before, after in events:
        line = f'{LABELS[table]} · {key} · {field}'
        link = (f'<a href="preview.html#{esc(preview_link(table, key))}">Inspect in preview →</a>'
                if ready else '')
        sections.append(f'<section><b>{action}</b><h2>{esc(line)}</h2>{link}<div>'
                        f'<article><strong>Current Explorer</strong><p>{esc(describe(before))}</p></article>'
                        f'<article><strong>Proposed</strong><p>{esc(describe(after))}</p></article></div></section>')
    status = ('<a href="preview.html#collection/horn">Open the proposed Explorer →</a>' if ready else
              'Publication blocked. Resolve the marked items or failed checks before applying changes.')
    return f"""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>Horn editorial review · {token}</title>
<style>
body{{background:#fbfaf6;color:#102d40;margin:5% auto;width:min(90%,1180px);font:17px/1.55 system-ui}}
h1,h2{{font:normal 2rem/1.1 Georgia,serif}}h1{{font-size:clamp(2rem,5vw,4rem)}}
section{{border-top:1px solid #bbb;margin-top:2rem;padding:1.5rem 0}}div{{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-top:1rem}}
article{{background:#f1ede4;padding:1rem;min-width:0}}article+article{{background:#e5efee}}
p{{white-space:pre-wrap;overflow-wrap:anywhere}}b,strong{{letter-spacing:.06em;text-transform:uppercase;font-size:.84rem;color:#71471a}}
a{{color:#103e56;font-weight:bold}}@media(max-width:700px){{div{{grid-template-columns:1fr}}}}
</style><main><b>Adventist History Explorer · Local review · {token}</b><h1>Horn editorial review</h1>
<p>{len(events)} {'change' if len(events) == 1 else 'changes'} from <a href="{ORIGIN}">A Life in Context</a>. Nothing has been published.</p>
<p>{status}</p><p>Review ID <code>{token}</code></p><p>Check names, dates, citations and sensitive details. Images and direct diary quotations remain under separate editorial control.</p>
{''.join(sections)}</main></html>"""


def preflight(root, code, work):
    for name in DISPLAY:
        (work / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(root / name, work / name)
    shutil.copytree(root / 'assets', work / 'assets')
    (work / 'records.js').write_text(code)
    for program in (['node', 'tests/check.cjs'], ['node', 'portable.cjs', 'preview.html']):
        result = subprocess.run(program, cwd=work, capture_output=True, timeout=60)
        if result.returncode:
            raise ValueError('Explorer checks failed. Inspect the proposed changes locally.')
    return (work / 'preview.html').read_bytes()


def snapshot(root):
    files = ['records.js', BASE, 'tools/horn_sync.py', 'tools/horn_source.py', *DISPLAY]
    files.extend(str(p.relative_to(root)) for p in sorted((root / 'assets').rglob('*')) if p.is_file())
    return digest({p: hashlib.sha256((root / p).read_bytes()).hexdigest() for p in files})


def prepare(root, upstream, approval=None, *, changes=None):
    original = (root / 'records.js').read_text()
    local = read_records(original)
    prior = json.loads((root / BASE).read_text())
    candidate, events = merge(local, prior, upstream)
    if not events:
        require(not approval, 'There is no pending change to apply')
        return 'CURRENT', None
    before = snapshot(root)
    code = render_records(original, candidate)
    new_base = baseline_text(fingerprints(upstream))
    token = digest([before, code, new_base])[:16]
    folder = root / 'private/horn-review' / token
    if approval:
        require(re.fullmatch('[a-f0-9]{16}', approval) and approval == token,
                'Review is stale or does not match. Prepare a fresh review.')
    ready = not any(e[0] == 'Hold' for e in events)
    preview = None
    if ready:
        with tempfile.TemporaryDirectory() as tmp:
            try:
                preview = preflight(root, code, Path(tmp))
            except (ValueError, subprocess.TimeoutExpired) as error:
                events.append(('Hold', 'records', 'validation', 'Failed checks', None, str(error)))
                ready = False
    if changes is not None:
        changes.extend(events)
    report_text = report(token, events, ready)
    if approval:
        require(ready and folder.is_dir(), 'No valid local preview for this approval')
        require((folder / 'review.html').read_text() == report_text and
                (folder / 'preview.html').read_bytes() == preview and
                (folder / 'records.js').read_text() == code and
                (folder / 'baseline.json').read_text() == new_base, 'Review files were modified')
        require(snapshot(root) == before, 'Explorer changed during review')
        # Only tracked local working files change. There is no git or release operation.
        with tempfile.TemporaryDirectory(dir=root / 'private') as temp:
            pending = Path(temp)
            (pending / 'records').write_text(code)
            (pending / 'base').write_text(new_base)
            os.replace(pending / 'records', root / 'records.js')
            try:
                os.replace(pending / 'base', root / BASE)
            except OSError:
                (root / 'records.js').write_text(original)
                raise
        return 'APPLIED LOCALLY', folder
    if folder.exists():
        require((folder / 'review.html').read_text() == report_text, 'Review changed. Inspect the local folder')
        return ('PENDING' if ready else 'BLOCKED'), folder
    folder.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=folder.parent) as tmp:
        stage = Path(tmp) / 'draft'
        stage.mkdir(mode=0o700)
        (stage / 'review.html').write_text(report_text)
        if ready:
            (stage / 'records.js').write_text(code)
            (stage / 'baseline.json').write_text(new_base)
            (stage / 'preview.html').write_bytes(preview)
            patch = difflib.unified_diff(original.splitlines(True), code.splitlines(True),
                                         'a/records.js', 'b/records.js')
            (stage / 'changes.diff').write_text(''.join(patch))
        stage.rename(folder)
    return ('REVIEW' if ready else 'BLOCKED'), folder


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['check', 'apply'])
    parser.add_argument('--approved', metavar='REVIEW_ID')
    args = parser.parse_args()
    if (args.command == 'apply') != bool(args.approved):
        parser.error('Only apply requires --approved REVIEW_ID')
    os.umask(0o077)
    state, folder = prepare(ROOT, project(public_data()), args.approved)
    print(state)
    if folder:
        print(folder / 'review.html')
        if state != 'BLOCKED':
            print(folder / 'preview.html')
    if state == 'BLOCKED':
        raise SystemExit(2)


if __name__ == '__main__':
    main()
