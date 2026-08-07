# AGENTS.md

## Git (PR only)

- Never `git push origin main`
- Branch from latest `main`, commit on branch, push branch, open PR in GitHub UI
- After push: stop, share PR link
- "create new branch" → create branch only, then wait

## Keyword: `push to gh`

Release-ready handoff. Do all of this:

1. Confirm requested work fully done (nothing missing/reverted)
2. `git status --short`: stage intended changes; ask if unexpected
3. Commit full task scope (clear message)
4. Push current branch (never `main`)
5. Share branch name, commit hash, PR link + say: Ready to merge with squash

Done = user only opens GitHub and clicks Merge (Squash).
