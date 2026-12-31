# Horn editorial review on GitHub Actions

The public Explorer and its editorial previews use separate repositories. No local scheduler, personal access token or connection to the internal archive is needed.

## For the editor

1. Sign in and open the [private review runs](https://github.com/fabio-adl/AHX-review/actions/workflows/horn-review.yml). Check the latest run on `main`. The schedule is 9 a.m. in Michigan. Use **Run workflow** for an extra check.
2. **CURRENT** means there is nothing new. **BLOCKED** indicates a conflict or failed check. Only a conflict report is available in that case. **REVIEW** provides an artifact containing a proposed edition.
3. Download and extract the ZIP within seven days. Open `review.html`, follow the links to `preview.html` and check the text, dates, sources, image choices and permissions. Keep the extracted files private. To decline an edition, leave it unpublished.
4. When ready to publish, open [Release reviewed Horn edition](https://github.com/fabio-adl/AHX/actions/workflows/horn-release.yml) in the public repository. On **main**, select **Run workflow**, choose **publish**, and paste only the 64-character code from `approval.txt`. The manual run is the authorization to publish. The **check** option does not publish.
5. Verify the successful run and the [live pilot](https://fabio-adl.github.io/AHX/#collection/horn). If the version changed before approval, repeat the private review. If the two branches have advanced but the Pages build failed, inspect the Pages job and retry the build for the approved commit.

A sample requested with **Run workflow** in the private repository includes the current edition when there is no pending change. It cannot be approved as a new release.

## For maintainers

The private repository runs an isolated check against both public AHX branches. It never receives permission to push to AHX. Keep the review repository private and restrict its readers to authorized editors. Anyone with read access can download its retained artifacts. Never make it public while it has review history.

The public workflow runs manually on `main`. Its first job has no write permissions. It rebuilds the candidate from the public exhibition and checks both branch revisions and the precise review files against the submitted digest. No private report or preview is uploaded in the public repository. A stale approval, a conflict, or a failed validation stops the run. Only the two approved data files pass to the release job. The code identifies an edition. It is not a password or a substitute for GitHub access controls.

The release job uses the short-lived workflow token to push both branches atomically, request a Pages build and verify the live files. It preserves the Pages metadata and never copies the review directory. It does not publish the original diary transcripts or import new quotations and images.

Local fallback instructions are in [the workstation guide](README.md). Run `python3 -B tests/test_horn_cloud.py` to check the artifact boundaries and approval behavior.
