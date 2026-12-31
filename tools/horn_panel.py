"""Render the private GitHub review. Only opaque edition IDs cross repositories."""
from collections import Counter
import html
import json
import re
from urllib.request import Request, urlopen

from horn_source import ORIGIN, require
from horn_sync import LABELS, preview_link

ACTIONS = 'https://github.com/fabio-adl/AHX/actions'
API = 'https://api.github.com/repos/fabio-adl/AHX/actions'
WORKFLOW = 'workflows/horn-release.yml'
LIVE = 'https://fabio-adl.github.io/AHX/#'
REVIEW = 'https://github.com/fabio-adl/AHX-review/actions/workflows/horn-review.yml'
SECTIONS = {'stories': 'Stories', 'readingPaths': 'Reading paths', 'people': 'People',
            'hornTimeline': 'Timeline', 'pairings': 'Diary and press', 'records': 'Sources'}
POSITIONAL = {'people': ['Name', 'Role', 'Profile', 'Source'],
              'hornTimeline': ['Year', 'Title', 'Life', 'Context', 'Source', 'Story', 'Image']}
NAMES = {'img': 'Image', 'desc': 'Introduction', 'refs': 'Sources', 'url': 'Reference',
         'issue': 'ADL issue', 'row': 'Entry', 'papers': 'Periodicals'}


def get_public(path):
    # This anonymous GET never sends text, an approval, credentials or private run IDs.
    request = Request(API + '/' + path, headers={'Accept': 'application/vnd.github+json',
                                                'User-Agent': 'AHX-editorial-review'})
    with urlopen(request, timeout=12) as response:
        return json.loads(response.read(3_000_000))


def pending_run(main, edition, read=get_public):
    """Match only this workflow, both branch tips and all four exact review files."""
    require(re.fullmatch('[0-9a-f]{64}', edition), 'Bad edition identifier')
    runs = read(WORKFLOW + '/runs?branch=main&status=waiting&per_page=12')['workflow_runs']
    for run in runs:
        rid = run['id']
        if not (isinstance(rid, int) and run['head_sha'] == main and run['run_attempt'] == 1
                and run['head_branch'] == 'main' and run['status'] == 'waiting'
                and run['path'] == '.github/' + WORKFLOW
                and run['repository']['full_name'] == 'fabio-adl/AHX'):
            continue
        jobs = read(f'runs/{rid}/jobs')['jobs']
        if any(j['name'] == 'Editorial approval ' + edition and not j['conclusion'] for j in jobs):
            return f'{ACTIONS}/runs/{rid}'
    return None


def esc(value):
    # Escape HTML and Markdown constructs, including image syntax, mentions and table delimiters.
    return re.sub(r'([\[\]@|*_~#!\\])', lambda match: f'&#{ord(match[1])};',
                  html.escape(str(value), quote=False))


def cell(value, table, row=False):
    if value in ('', None, []):
        return '—'
    if row and table in POSITIONAL and isinstance(value, list):
        value = dict(zip(POSITIONAL[table], value, strict=True))
    if isinstance(value, dict):
        return '<br>'.join(f'{esc(NAMES.get(k, k.capitalize()))} · {cell(v, table)}'
                           for k, v in value.items() if v not in ('', None, []))
    if isinstance(value, list):
        if table == 'stories' and any(p.startswith(('@', '~', '!')) for p in value):
            def paragraph(p):
                if p.startswith('@'):
                    return '<b>' + esc(p[1:]) + '</b>'
                if p.startswith('~'):
                    return 'Illustrations · ' + esc(p[1:])
                if p.startswith('!'):
                    return 'Existing excerpt · ' + esc(p[1:])
                return esc(p)
            return '<br><br>'.join(paragraph(p) for p in value)
        return ', '.join(cell(v, table) for v in value)
    if isinstance(value, str) and value.startswith('https://'):
        # URLs are already limited to archival and institutional hosts by horn_source.
        return f'<a href="{html.escape(value, quote=True)}">Open source</a>'
    return esc(value)


def card(event):
    action, table, key, field, before, after = event
    label = f'{LABELS[table]} · {key}'
    if action == 'Add':
        if isinstance(after, dict):
            title = after.get('title', key)
            fields = {k: v for k, v in after.items() if k != 'title'}
        else:
            fields = dict(zip(POSITIONAL[table], after, strict=True))
            title = fields.pop('Title' if table == 'hornTimeline' else 'Name')
        return (f'<details><summary>{esc(title)} · {esc(key)}</summary>'
                f'<p>{cell(fields, table)}</p></details>')
    row = field == 'row'
    live = LIVE + preview_link(table, key)
    return (f'**{esc(label)}** · {esc(NAMES.get(field, field))} · {esc(action)}'
            f' · [View current entry]({live})\n\n'
            '| Current Explorer | Proposed edition |\n| --- | --- |\n'
            f'| {cell(before, table, row)} | {cell(after, table, row)} |')


def panel_parts(status, events, link):
    counts = Counter(event[0] for event in events)
    additions = counts['Add']
    lines = ['## Adventist History Explorer · Horn', '**Private editorial review**'
             f'　·　[A Life in Context]({ORIGIN})　·　[Published Explorer]({LIVE}collection/horn)']
    if status == 'CURRENT':
        return ['\n\n'.join(lines + ['The published edition is current. No decision is needed.'])]
    require(status in ('REVIEW', 'BLOCKED') and events, 'Unexpected review')
    lines += [f'### {len(events)} changes', '| New entries | Edits | Already aligned | Conflicts |\n'
              '| ---: | ---: | ---: | ---: |\n'
              f'| {additions} | {counts["Update"]} | {counts["Aligned"]} | {counts["Hold"]} |']
    if status == 'BLOCKED' or counts['Hold']:
        decision = '**Publication blocked.** Resolve the flagged entries and run a new review.'
    elif link:
        require(re.fullmatch(re.escape(ACTIONS) + '/runs/[0-9]+', link), 'Invalid decision URL')
        decision = (f'**[Review publication on GitHub]({link})** · Opening the link does not publish.\n\n'
                    'In **Review deployments**, select **horn-publication**. Choose '
                    '**Approve and deploy** to publish this entire edition or **Reject** to decline. '
                    'The decision and any comment are public. Leave private details out of the comment.')
    else:
        decision = ('**No matching approval is waiting.** If the release check is still running, '
                    f'[start a fresh private review]({REVIEW}) when it finishes. Otherwise '
                    f'[prepare an edition]({ACTIONS}/{WORKFLOW}) first. Do not approve a different run.')
    lines += ['Check the wording, dates, source credits and permissions. '
              'Expand a title to read a proposed entry. The editorial decision follows the last item. '
              'If any content is missing, do not approve.']
    require(all(e[1] in SECTIONS for e in events), 'Unsupported section')
    groups = [('Changes to existing entries', [e for e in events if e[0] != 'Add'])]
    for table, title in SECTIONS.items():
        groups.append((title, [e for e in events if e[0] == 'Add' and e[1] == table]))

    # GitHub can truncate rendered summaries well below its file upload limit.
    # Keep sections intact whenever possible. Never split an individual comparison.
    chunks = [{'lines': lines, 'items': 0, 'size': len('\n\n'.join(lines).encode())}]
    for title, group in groups:
        cards = [card(e) for e in group]
        while cards:
            chunk = chunks[-1]
            size = sum(len(c.encode()) + 2 for c in cards)
            if chunk['items'] and (chunk['size'] + size > 32_000 or chunk['items'] + len(cards) > 50):
                chunk = {'lines': [], 'items': 0, 'size': 0}
                chunks.append(chunk)
            batch = []
            while cards and chunk['items'] < 50:
                size = len(cards[0].encode()) + 2
                if chunk['size'] + size > 32_000:
                    break
                batch.append(cards.pop(0))
                chunk['size'] += size
                chunk['items'] += 1
            require(batch, 'Entry too long for browser review')
            chunk['lines'] += [f'### {title} · {len(batch)}', *batch]
    require(sum(c['items'] for c in chunks) == len(events) and len(chunks) <= 16, 'Unexpected size')
    chunks[-1]['lines'] += ['---', f'### Editorial decision · {len(events)} changes', decision]
    parts = []
    for i, chunk in enumerate(chunks, 1):
        label = f"Part {i} of {len(chunks)} · {chunk['items']} items"
        body = '\n\n'.join(chunk['lines'])
        if i < len(chunks):
            body += f'\n\n**End of part {i}. Continue below to part {i+1}.**'
        parts.append(f'## {label}\n\n{body}')
    return parts


def panel(status, events, link):
    return '\n\n'.join(panel_parts(status, events, link))
