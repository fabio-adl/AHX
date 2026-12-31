#!/usr/bin/env bash
# Use only after the isolated verification job has confirmed the exact preview.
set -euo pipefail
test "$GITHUB_REPOSITORY" = fabio-adl/AHX
[[ "$GITHUB_EVENT_NAME" =~ ^(workflow_dispatch|schedule|push)$ ]]
test "$GITHUB_RUN_ATTEMPT" = 1
test "$REVIEWER_ID" = 175033677
test "$GITHUB_REF" = refs/heads/main
test "$HORN_MODE" = publish
test "$(git rev-parse HEAD)" = "$GITHUB_SHA"
test "$(git rev-parse origin/gh-pages)" = "$REVIEWED_PAGES"
test -z "$(git status --porcelain)"
git diff --exit-code --quiet HEAD origin/gh-pages -- records.js collections.js explorer.css assets
for name in records.js baseline.json; do
  test -s "../handoff/$name" && test ! -L "../handoff/$name" || exit 1
done
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git worktree add --quiet --detach ../site "$REVIEWED_PAGES"
cp ../handoff/records.js records.js
cp ../handoff/baseline.json tools/horn-baseline.json
git add -- records.js tools/horn-baseline.json
git diff --cached --check
git commit --quiet -m 'Accept reviewed Horn editorial changes'
cp records.js explorer.js ../site/
git -C ../site add -- records.js explorer.js
git -C ../site diff --cached --check
if ! git -C ../site diff --cached --quiet; then
  git -C ../site commit --quiet -m 'Publish the approved Horn edition'
fi
site=$(git -C ../site rev-parse HEAD)
# Refuse a changed branch and push both fast-forwards as a single transaction.
test "$(git rev-parse HEAD^)" = "$GITHUB_SHA"
git merge-base --is-ancestor "$REVIEWED_PAGES" "$site"
git push --atomic origin HEAD:refs/heads/main "$site:refs/heads/gh-pages"
if [[ "$site" != "$REVIEWED_PAGES" ]]; then
  # A push with the workflow token alone does not trigger a Pages build.
  gh api --method POST "repos/$GITHUB_REPOSITORY/pages/builds" --silent
  for attempt in {1..24}; do
    if curl --silent --fail --max-time 20 "https://fabio-adl.github.io/AHX/records.js?release=$site" | cmp -s - records.js &&
       curl --silent --fail --max-time 20 "https://fabio-adl.github.io/AHX/explorer.js?release=$site" | cmp -s - explorer.js; then
      echo 'Verified the live Explorer.' >> "$GITHUB_STEP_SUMMARY"
      exit 0
    fi
    sleep 10
  done
  echo 'Approved commits are on GitHub. Check the Pages build before retrying.' >&2
  exit 1
fi
