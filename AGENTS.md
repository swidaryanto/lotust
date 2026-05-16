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
