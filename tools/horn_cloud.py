"""Build a private Actions review, or validate a separately approved release."""
import hashlib
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

from horn_source import project, public_data, require
from horn_sync import ROOT, prepare, preflight

PUBLIC = 'fabio-adl/AHX'
PRIVATE = 'fabio-adl/AHX-review'
RELEASE = 'https://github.com/fabio-adl/AHX/actions/workflows/horn-release.yml'
BUNDLE = ('records.js', 'baseline.json', 'review.html', 'preview.html')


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
        code = approval_id(folder, main, pages)
        (output / 'approval.txt').write_text(
            'AHX editorial review\n\nOpen review.html and preview.html after extracting this ZIP. '
            'Check the sources, interpretation, dates and privacy before approving.\n\n'
            f'To publish this exact revision, a maintainer must open\n{RELEASE}\n'
            'Choose Run workflow on main, select publish and paste only this approval code.\n\n'
            f'{code}\n\nMain {main}\nPages {pages}\n'
            'A change to the candidate or either branch requires a fresh review.\n')


def run():
    review = os.environ['GITHUB_REPOSITORY'] == PRIVATE
    action = os.environ['HORN_MODE']
    require(os.environ['GITHUB_REF'] == 'refs/heads/main', 'Use main')
    if review:
        require(os.environ['IS_PRIVATE'] == 'true' and action in ('review', 'sample'), 'Private only')
    else:
        require(os.environ['GITHUB_REPOSITORY'] == PUBLIC and
                os.environ['GITHUB_EVENT_NAME'] == 'workflow_dispatch' and
                action in ('check', 'publish'), 'Manual workflow only')
    main, pages = revisions()
    if not review:
        require(main == os.environ['GITHUB_SHA'], 'Main advanced')
    if action == 'publish':
        require(re.fullmatch('[a-f0-9]{64}', os.environ['APPROVAL']), 'Missing approval')
    status, folder = prepare(ROOT, project(public_data()))
    target = ROOT.parent / 'handoff'
    if not review:
        if action == 'publish':
            package(status, folder, target, main, pages, os.environ['APPROVAL'])
            with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
                print(f'pages={pages}', file=f)
                print('approved=true', file=f)
        else:
            require(status != 'BLOCKED', 'Check failed')
        return
    package(status, folder, target, main, pages)
    message = {
        'CURRENT': 'The research matches the accepted baseline. There is nothing to approve.',
        'REVIEW': 'Extract the private archive, compare **review.html** and **preview.html**, '
                  'then read **approval.txt**. Only approve the version you reviewed.',
        'BLOCKED': 'Publication is blocked. Download the private review report to inspect conflicts.'
    }[status]
    if action == 'sample' and status == 'CURRENT':
        target.mkdir()
        with tempfile.TemporaryDirectory() as tmp:
            preview = preflight(ROOT, (ROOT / 'records.js').read_text(), Path(tmp))
        (target / 'preview.html').write_bytes(preview)
        (target / 'README.txt').write_text('Current edition for testing. No pending release or approval code.')
        message += ' A copy of the accepted edition is attached for testing.'
    with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
        print('state=' + status, file=f)
        print('bundle=' + str(target.exists()).lower(), file=f)
    with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as f:
        print(f'## Horn · {status}\n\n{message}\n\nExplorer revision `{main[:12]}`. '
              'Nothing was published.', file=f)


if __name__ == '__main__':
    os.umask(0o077)
    try:
        run()
    except Exception:
        # Never include exception details, remote text or an approval in public job logs.
        print('Check stopped. Verify the review, both revisions, the public source and the tests.',
              file=sys.stderr)
        sys.exit(1)
