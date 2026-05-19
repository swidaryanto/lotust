# AGENTS.md

## Git Workflow (PR Only)

For this repo, always use Pull Request flow. Do not push directly to `main`.

1. Create branch from latest `main`
```bash
git checkout main
git pull origin main
git checkout -b <type>/<short-name>
```

2. Commit changes on branch
```bash
git add <files>
git commit -m "<message>"
```

3. Push branch
```bash
git push -u origin <type>/<short-name>
```

4. Open PR manually in GitHub UI
- Base: `main`
- Compare: your branch
- Merge only after review

Rules for assistants in this repo:
- Never run `git push origin main`
- Always stop after branch push and share PR link
- If user says "create new branch", do only branch creation first, then stop and wait next instruction.

## Keyword Workflow: `push to gh`

When user says `push to gh`, assistants must treat it as a release-ready handoff command.

Required sequence before pushing:

1. Confirm work is fully done
- Re-check all requested UI/content/behavior changes are implemented.
- Re-check nothing requested is missing or reverted.

2. Verify working tree
- Run `git status --short`.
- If there are intended unstaged changes, stage them.
- If there are unexpected changes, pause and ask user.

3. Commit complete scope
- Commit all requested changes for that task (not partial leftovers).
- Use clear commit message describing full task scope.

4. Push branch and provide PR-ready output
- Push current branch (never `main`).
- Share branch name, commit hash, and PR link.
- State clearly: “Ready to merge with squash.”

Definition of done for `push to gh`:
- User should only need to open GitHub and click **Merge (Squash)**.
