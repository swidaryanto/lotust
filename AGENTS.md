# AGENTS.md

## Communication

Default: caveman lite (see `.cursor/rules/caveman.mdc`). Terse replies, less token waste. Off: `stop caveman` / `normal mode`.

## Git (PR only)

- Never `git push origin main`
- **Every PR = new branch.** Do not reuse an old feature branch for a new change set.
- Branch from latest `main`, commit on that new branch, push branch, open PR in GitHub UI
- After push: stop, share PR link
- "create new branch" → create branch only, then wait
- "create PR" / `push to gh` → make sure work is on a fresh task branch first, then push + PR

## Keyword: `push to gh`

Release-ready handoff. Do all of this:

1. Confirm requested work fully done (nothing missing/reverted)
2. `git status --short`: stage intended changes; ask if unexpected
3. Commit full task scope (clear message)
4. Push current branch (never `main`)
5. Share branch name, commit hash, PR link + say: Ready to merge with squash

Done = user only opens GitHub and clicks Merge (Squash).
