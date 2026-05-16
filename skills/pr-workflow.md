# PR Workflow Skill (lotust)

Goal: every change goes through branch + PR, never direct push to `main`.

## 1) Branch Naming Rule
Use: `<type>/<scope>-<intent>`

Examples:
- `feat/activity-add-cms-cards`
- `fix/activity-gap-spacing`
- `chore/remove-d2c-and-pr-workflow-skill`

Pick scope from changed area (`activity`, `home`, `resume`, `infra`, `docs`).

## 2) Start Change Safely
```bash
git checkout main
git pull origin main
git checkout -b <type>/<scope>-<intent>
```

## 3) Verify What Changed On Branch
```bash
git branch --show-current
git status -sb
git diff --name-only
```

## 4) Commit + Push Branch
```bash
git add <files>
git commit -m "<clear message>"
git push -u origin <type>/<scope>-<intent>
```

## 5) Open PR Manually
Use compare URL:
`https://github.com/swidaryanto/lotust/compare/main...<branch>?expand=1`

## 6) Guardrails
- Do not run `git push origin main`
- Keep `main` clean (no local commits ahead)
- If accidentally commit on `main`, create branch from current HEAD, then reset local `main` to `origin/main`

## Current branch for this change
- Branch: `chore/remove-d2c-and-pr-workflow-skill`
- Includes: remove D2C section in Activity Space + add PR workflow docs (`AGENTS.md`, `skills/pr-workflow.md`)
