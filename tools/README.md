# Reviewing Horn updates

The importer checks [A Life in Context](https://horn-life-in-context-car.bigwallaby128.chatgpt.site/) against the last accepted editorial data. Its first baseline is exhibition version 7. The check writes only to an ignored local directory. It has no command for publishing, sending a message or pushing a branch.

## Set up a review workstation

The public Explorer requires no Python or network connection to display the local content. The review tool uses Python 3.10 or later, Node.js 20 or later, and a pinned QuickJS runtime. From the repository root, run these commands once on a new workstation.

```sh
python3 -m pip install --only-binary=:all: --no-deps --target private/horn-libs -r tools/requirements.txt
python3 -B tests/test_horn_sync.py
node tests/check.cjs
```

## Check for changes

```sh
python3 -B tools/horn_sync.py check
```

The [browser review](ACTIONS.md) runs on GitHub. This workstation command is an optional fallback. A fresh clone does not install a schedule. No GitHub secrets or access to the archives are required.

| Result | Editorial action |
| --- | --- |
| `CURRENT` | No change in the selected fields. |
| `REVIEW` | Open the local `review.html` to compare old and proposed text, then follow its link to the portable `preview.html`. |
| `PENDING` | The same proposal is still waiting for review. Reuse the existing files. |
| `BLOCKED` | An item was removed, an identifier conflicts, a customized field diverged, or a validation failed. Resolve the discrepancy before rerunning the check. |
| Error | Check connectivity, source format and the reader installation. The accepted baseline stays unchanged. |

The review directory is `private/horn-review/<review-id>/`. Check dates, source credits, captions, interpretation, sensitive details, and links to related collections. New stories and paths reuse an existing image until an editor selects a cover. Review content locally before creating a branch or pull request in this public repository. Keep local review folders out of commits.

## Apply a specific approval

Only after a human editor approves the exact review ID, run the following steps with that ID in place of the example. To decline the proposal, leave the working tree unchanged. An unchanged pending review will not create a duplicate.

```sh
python3 -B tools/horn_sync.py apply --approved REVIEW_ID
git diff --check
node tests/check.cjs
python3 -B tests/test_horn_sync.py
git diff -- records.js tools/horn-baseline.json
```

Application reads the public exhibition again, rechecks the Explorer and regenerates the proposal. A different source projection, changed local inputs, a changed review file or a failed check prevents application. A successful application writes `records.js` and `tools/horn-baseline.json` to the local working tree together. It does not commit them. Keep the reviewed pair together on `main`.

## Release

Publishing is a separate maintainer action. Confirm authorization to update the public site. Compare the tested static files from `main` with the current `gh-pages` branch, preserve its sharing metadata and `.nojekyll`, and review the release diff. Only the website files belong on `gh-pages`. Exclude the baseline, scripts under `tools/`, tests, review files and Python environment. Verify the live [1973 comparison](https://fabio-adl.github.io/AHX/#compare) and any changed pages.

## Scope and safeguards

- Read the named public site over HTTPS. Evaluate its data declarations in a time- and memory-limited QuickJS context with no host functions. Ignore inline hosting scripts and the interface script.
- Import selected reference fields, editorial notes, stories, profiles, timeline dates, paths and periodical comparisons. Ignore upstream raw quotations, scans, image files, styles and application code. Changes confined to the excluded fields do not trigger a review.
- Preserve the six published diary excerpts and the Explorer’s hand-selected images. Review any new quotations, permissions or artwork separately.
- Store field fingerprints in `horn-baseline.json`. A locally edited field is retained when the source field is unchanged. A conflict in that same field requires manual reconciliation. Lists such as story paragraphs are compared as a unit.
- Preserve the distinct Horn and Byington register keys. Test navigation, linked sources and the portable build in a temporary copy. Keep the last published version intact on any failure.
- The check uses the local checkout. Keep it current with the reviewed `main` branch and resolve any local work before applying a proposal. This is an editorial safeguard for this workflow. Repository access controls are managed separately.
