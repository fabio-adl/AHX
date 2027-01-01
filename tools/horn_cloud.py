"""Build a private Actions review, or validate a separately approved release."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from urllib.parse import urlencode

from horn_panel import pending_run, panel_parts, REVIEW
from horn_source import JS, project, public_data, require
from horn_sync import ROOT, prepare, preflight

PUBLIC = 'fabio-adl/AHX'
PRIVATE = 'fabio-adl/AHX-review'
BUNDLE = ('records.js', 'baseline.json', 'review.html', 'preview.html')


# The private viewer uses these exact templates, application scripts and assets.
VIEW_TREE = 'e32e39cbe4c98dfabfeb1114b90d38a540f29ac17f6823b2f545681db948ebdb'


def preview_link(status, base, review, main, folder, modules):
    """No token, approval ID, draft content or arbitrary destination in a review URL."""
    if status not in ('REVIEW', 'CURRENT') or not base:
        return ''
    require(re.fullmatch(r'https://[a-z0-9-]+[.][a-z0-9-]+[.]chatgpt[.]site', base)
            and re.fullmatch('[1-9][0-9]{0,19}', review)
            and re.fullmatch('[0-9a-f]{40}', main), 'Invalid preview configuration')
    tree = subprocess.check_output(['git', 'ls-tree', 'HEAD', 'assets', 'collections.js',
                                    'explorer.css', 'explorer.js', 'index.html', 'portable.cjs'], cwd=ROOT)
    if hashlib.sha256(tree).hexdigest() != VIEW_TREE:
        return 'The Explorer design has changed. Use the private offline preview until the viewer is refreshed.'
    proposed = status == 'REVIEW'
    records = ((folder if proposed else ROOT) / 'records.js').read_bytes()
    params = dict(rev=main, data=hashlib.sha256(records).hexdigest(), review=review)
    if proposed:
        require(1 <= len(modules) <= 23 and modules[0].split('?')[0] == 'data.js'
                and all(JS.fullmatch(m) and m.split('?')[0] != 'app.js' for m in modules),
                'Unexpected public data module')
        params['src'] = ','.join(modules)
    url = base + '/?' + urlencode(params)
    return (f'**[Open interactive preview]({url})** · [Start with Horn]({url}#collection/horn)'
            ' · Sign in with the owner’s ChatGPT account. Use **Back to review** to return here.')


def approval_id(folder, main, pages):
    """Bind the review to both branch tips and the exact files the editor inspected."""
    require(all(re.fullmatch('[0-9a-f]{40}', v) for v in (main, pages)), 'Invalid revision')
    h = hashlib.sha256(f'AHX-v1 {main} {pages}'.encode())
    for filename in BUNDLE:
        h.update(hashlib.sha256((folder / filename).read_bytes()).digest())
    return h.hexdigest()


def revisions():
    def git(*args):
        return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()
    main = git('rev-parse', 'HEAD')
    pages = git('rev-parse', 'refs/remotes/origin/gh-pages')
    # Only the reviewed data and the dynamic Explorer display may change on Pages.
    require(not git('diff', '--name-only', main, pages, '--', 'records.js', 'assets',
                    'collections.js', 'explorer.css'), 'Unexpected site drift')
    require(not git('status', '--porcelain', '--untracked-files=no'), 'Dirty checkout')
    return main, pages


def package(status, folder, output, main, pages, supplied=None):
    """Private artifacts contain HTML. A successful public check returns only approved data."""
    if supplied is not None:
        require(status == 'REVIEW' and re.fullmatch('[0-9a-f]{64}', supplied)
                and supplied == approval_id(folder, main, pages), 'Approval mismatch')
        output.mkdir()
        for name in ('records.js', 'baseline.json'):
            shutil.copyfile(folder / name, output / name)
        return
    if status == 'CURRENT':
        return
    require(status in ('REVIEW', 'BLOCKED'), 'Unexpected state')
    output.mkdir()
    shutil.copyfile(folder / 'review.html', output / 'review.html')
    if status == 'REVIEW':
        shutil.copyfile(folder / 'preview.html', output / 'preview.html')


def run():
    review = os.environ['GITHUB_REPOSITORY'] == PRIVATE
    action = os.environ['HORN_MODE']
    require(os.environ['GITHUB_REF'] == 'refs/heads/main', 'Use main')
    if review:
        require(os.environ['IS_PRIVATE'] == 'true' and action in ('review', 'sample'), 'Private only')
    else:
        require(os.environ['GITHUB_REPOSITORY'] == PUBLIC and
                os.environ['GITHUB_EVENT_NAME'] in ('workflow_dispatch', 'schedule', 'push') and
                os.environ['GITHUB_RUN_ATTEMPT'] == '1' and
                action in ('stage', 'publish'), 'Start a new run from main')
    main, pages = revisions()
    if not review:
        require(main == os.environ['GITHUB_SHA'], 'Main advanced')
    if action == 'publish':
        require(re.fullmatch('[a-f0-9]{64}', os.environ['APPROVAL']), 'Missing approval')
    events = []
    modules = []
    status, folder = prepare(ROOT, project(public_data(modules=modules)), changes=events)
    target = ROOT.parent / 'handoff'
    if action == 'publish':
        package(status, folder, target, main, pages, os.environ['APPROVAL'])
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            print(f'pages={pages}', file=f)
            print('approved=true', file=f)
        return
    if not review:
        require(status != 'BLOCKED', 'Check failed')
        if status == 'REVIEW':
            edition = approval_id(folder, main, pages)
            previous = pending_run(main, edition)
            if previous:
                message = f'[A decision is already pending for this edition]({previous}).'
            else:
                with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
                    print(f'edition={edition}', file=f)
                message = 'Waiting for the editor. Only approve from the matching private comparison.'
        else:
            message = 'No editorial action is needed.'
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
            print(f'## Horn publication\n\n{message}\n\n[Open private reviews]({REVIEW})', file=f)
        return
    package(status, folder, target, main, pages)
    decision = None
    if status == 'REVIEW':
        decision = pending_run(main, approval_id(folder, main, pages))
    parts = panel_parts(status, events, decision)
    viewer = preview_link(status, os.environ.get('PREVIEW_SITE'), os.environ['GITHUB_RUN_ID'],
                          main, folder, modules)
    summary = parts[0]
    if viewer:
        summary = viewer + '\n\n' + summary
    pages = []
    if len(parts) > 1:
        require(os.environ.get('PANEL_PAGES') == '1', 'Private workflow needs paged summaries')
        for i, part in enumerate(parts[1:], 2):
            (target / f'part-{i}.md').write_text(part + '\n')
            pages.append(i)
    if action == 'sample' and status == 'CURRENT':
        target.mkdir()
        with tempfile.TemporaryDirectory() as tmp:
            preview = preflight(ROOT, (ROOT / 'records.js').read_text(), Path(tmp))
        (target / 'preview.html').write_bytes(preview)
        (target / 'README.txt').write_text('Current edition for testing. No pending release or approval code.')
        summary += '\n\nA copy of the accepted edition is attached for testing.'
    with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
        print('pages=' + json.dumps(pages), file=f)
        print('state=' + status, file=f)
        print('bundle=' + str(target.exists()).lower(), file=f)
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
        print(summary, file=f)


if __name__ == '__main__':
    os.umask(0o077)
    try:
        run()
    except Exception:
        # Never include exception details, remote text or an approval in public job logs.
        print('Check stopped. Verify the review, both revisions, the public source and the tests.',
              file=sys.stderr)
        sys.exit(1)
