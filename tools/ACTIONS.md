# Review Horn in the browser

Sign into GitHub and open [Private Horn review](https://github.com/fabio-adl/AHX-review/actions/workflows/horn-review.yml). Choose the latest successful run on `main` and read its **Summary**. Read all numbered parts on the same page. The decision link follows the last item. The comparison is private. The publication decision belongs to the public Explorer.

## Editorial review

1. Choose **Open interactive preview** for the whole Explorer or **Start with Horn** for the pilot. Sign in to the owner-only Site with the authorized ChatGPT account. Check the edition label, browse and search, then choose **Back to review**. If verification stops, refresh the review before deciding. A direct visit without a review link shows a reference edition.
2. Look at the totals and compare existing entries side by side. Expand a new entry by its title to read the wording, dates, related material and source credits. Verify interpretation and publication permissions. If the edition is current there is nothing to approve. A conflict blocks the edition.
3. Use **Review publication on GitHub** in that comparison. The link opens the public run that matches this exact edition. Opening it has no effect on the site. Do not follow a different approval notification or paste private details in a public comment.
4. Select **Review deployments** and check **horn-publication**. As the designated editor, select **Approve and deploy** to authorize the entire edition, **Reject** to stop this run, or leave it waiting. GitHub records the decision publicly. A later check can propose an outstanding change again.
5. Verify the successful release and [live Horn pilot](https://fabio-adl.github.io/AHX/#collection/horn). If a check fails, read the run status before trying again. An outdated approval cannot release a new edition. If only the Pages build failed after the approved commits were pushed, check the Pages job and retry the build for those commits.

A download is optional. For a full offline walkthrough, extract the private artifact within seven days and open `preview.html`. The private comparison in the run summary follows the repository's workflow history retention. Keep the repository private and limit read access to editors.

## Refresh the panel

The public [publication workflow](https://github.com/fabio-adl/AHX/actions/workflows/horn-release.yml) checks for a pending edition at 8:23 a.m. Michigan time. The [private comparison](https://github.com/fabio-adl/AHX-review/actions/workflows/horn-review.yml) runs at 9 a.m. Schedules can be delayed. To refresh manually, choose **Run workflow** on `main` in the public workflow first. Once it reaches the approval step or identifies an existing request, choose **Run workflow** on `main` in the private workflow. A missing match disables the decision link. Start a new run instead of rerunning an older attempt.

## Controls

- The private workflow supplies the owner-only viewer origin in `PREVIEW_SITE`. Keep its access policy restricted. The URL contains only a public base revision, records fingerprint, public module names and private run number. No credentials or proposals are sent in URLs.
- The viewer reconstructs the proposal from the same published sources and checks the resulting records against the review before displaying them. A later change to upstream data can invalidate an old preview. For a new design or asset set, refresh the private viewer and update `VIEW_TREE` after comparing its files to the Explorer.

- The private run has no write permission to the Explorer. It reads the public exhibition and builds the proposal independently. It finds an outstanding public decision by matching a fingerprint of both branch revisions, data, baseline, comparison and standalone preview. The public request contains only the fingerprint and operational metadata.
- The `horn-publication` environment requires the repository owner to review. The decision job checks the recorded GitHub approval, the editor ID, and the environment ID. A replacement environment or editor requires a reviewed workflow and test update. There is no manual code entry.
- The next job rebuilds the edition and compares the fingerprint. Only approved public data files reach the separate write job, which updates both branches atomically, requests a Pages build and verifies live bytes. Original transcripts, new direct diary quotations and new images stay outside the automatic import.
- Test with `python3 -B -m unittest discover -s tests` and `node tests/check.cjs`. See [local fallback](README.md) for separate workstation checks.
