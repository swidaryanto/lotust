<img width="156" height="156" alt="Lotust Image x3" src="https://github.com/user-attachments/assets/59d5ab31-f374-4e95-a226-4eee974b80a6" />

Lotust is the personal portfolio of Septian Widaryanto, a Senior Product Designer. The live site is [widaryanto.com](https://www.widaryanto.com/). The app is React, TypeScript, and Vite. Posts are edited in the Sanity Studio in `studio-lotust/`.

## Tech stack

- React 18 and TypeScript
- Vite 7 for the dev server and the production build
- Sanity (`@sanity/client` on the site, Sanity Studio in `studio-lotust/`)
- PostHog for product analytics, only when a project token is set
- Fish Audio for optional intro text-to-speech

`lab-astryx/` is a separate app with its own README. It is not part of this site's install or build.

## Prerequisites

- Node.js 20.19.0 or newer. The root `.nvmrc` pins `20.19.0`. `package.json` `engines` requires `node` `>=20.19.0` and `npm` `>=10`. GitHub Actions uses Node 20.19.0.
- npm 10 or newer.

Root scripts (`dev`, `build`, `lint`, `preview`) keep the current Node when it is already 20.19.0 or newer. If it is older and nvm is installed, they switch to 20.19.0.

Studio scripts always require nvm. They run `nvm use`, which reads `studio-lotust/.nvmrc` (`22.12.0`). The Studio `engines` field still allows Node `>=20.19.0`. nvm refuses to start when `npm_config_prefix` is set. npm sets that variable for `npm run` scripts, so the Studio `npm run` commands exit before Sanity starts. Run the wrapper directly, as shown below.

## Install and run the site

From the repository root:

```bash
npm ci
cp .env.example .env
npm run dev
```

`npm ci` installs the lockfile. That is the same install CI uses.

The dev server listens on port 5175 and does not fall back to another port. Open http://localhost:5175.

`.env` is gitignored. The site starts without it. Sanity posts need the `VITE_SANITY_*` variables. PostHog stays off until `VITE_POSTHOG_PROJECT_TOKEN` is set. Fish Audio needs `FISH_API_KEY`.

## Environment variables

Copy names from `.env.example` into `.env` and set your own values. Do not commit `.env`. This list is names and purpose only.

| Name | Purpose |
| --- | --- |
| `VITE_SANITY_PROJECT_ID` | Sanity project id. Read by the browser client in `src/lib/sanity.ts` and by the `/api/sanity-query` proxy in `api/sanity-query.js`. |
| `VITE_SANITY_DATASET` | Sanity dataset for those same reads. |
| `VITE_SANITY_API_VERSION` | Sanity API version for those same reads. If it is unset, the client and the proxy use a built-in default. |
| `VITE_POSTHOG_PROJECT_TOKEN` | PostHog project token. `src/main.tsx` initializes PostHog only when this is set. |
| `VITE_POSTHOG_HOST` | PostHog API host, used when the token is set. If it is empty, the client uses a built-in host. |
| `FISH_API_KEY` | Fish Audio API key. Server-side only (not a `VITE_` variable). Used by the Vite `/api/tts` middleware and by `tts:intro`, `tts:previews`, and `tts:voices`. |
| `FISH_VOICE_ID` | Fish Audio voice id for intro speech and `/api/tts`. If it is empty, the plugin and the intro script use a built-in default voice. |

The Studio does not read this file. Its project id and dataset are set in `studio-lotust/sanity.config.ts` and `studio-lotust/sanity.cli.ts`. Use the same project and dataset as `VITE_SANITY_PROJECT_ID` and `VITE_SANITY_DATASET`.

## npm scripts

Root scripts go through `scripts/run-with-nvm.sh`.

| Script | What it runs |
| --- | --- |
| `npm run dev` | Vite dev server on port 5175 |
| `npm run build` | `tsc`, then `vite build` |
| `npm run lint` | ESLint on `.ts` and `.tsx` files, failing when there are warnings |
| `npm run preview` | Vite preview of the production build, also on port 5175 |
| `npm run tts:intro` | Writes `public/audio/intro.mp3` with Fish Audio. Requires `FISH_API_KEY` in the environment or in `.env`. |
| `npm run tts:previews` | Writes short Fish Audio voice previews. Requires `FISH_API_KEY`. |
| `npm run tts:voices` | Lists Fish Audio voices. Requires `FISH_API_KEY`. |

## Production build

```bash
npm run build
npm run preview
```

`npm run build` typechecks the project, then writes the static site to `dist/`. Preview serves that folder at http://localhost:5175.

## Sanity Studio

`studio-lotust/` is its own npm project (`package.json` and `package-lock.json`). The schema is a `post` document (Project, Writing, and a legacy Experiment category). Plugins are Structure, Vision, and Mux input.

Install, then run a command through the wrapper with `npm_config_prefix` unset:

```bash
cd studio-lotust
npm ci
env -u npm_config_prefix bash ./scripts/run-with-nvm.sh dev
```

That wrapper runs `npx sanity dev`. It exits if nvm is not installed. The same form works for the other Studio commands (`start`, `build`, `deploy`, `deploy-graphql`).

`package.json` also defines `npm run dev`, `start`, `build`, `deploy`, and `deploy-graphql`. Those entries call the same wrapper, but they fail while `npm_config_prefix` is set.

### Studio commands

Run these from `studio-lotust/` as `env -u npm_config_prefix bash ./scripts/run-with-nvm.sh <command>`.

| Command | What the wrapper runs |
| --- | --- |
| `dev` | `sanity dev` |
| `start` | `sanity start` |
| `build` | `sanity build` |
| `deploy` | `sanity deploy` |
| `deploy-graphql` | `sanity graphql deploy` |

`studio-lotust/sanity.cli.ts` sets `deployment.autoUpdates` to true for deployed studios.

## Deployment

`index.html` sets the canonical URL to `https://www.widaryanto.com/` (the app also treats `widaryanto.com` as production). `vercel.json` defines the PostHog `/ingest` proxy used in `src/main.tsx`. This repo has no Netlify config or deploy workflow, so the host is not defined here.

GitHub Actions (`.github/workflows/ci.yml`) runs on pull requests and on pushes to `main`, `codex/**`, `fix/**`, and `feat/**`. With Node 20.19.0 it runs `npm ci`, then `npm run lint` and `npm run build`. It does not deploy.

`api/sanity-query.js` is the same-origin proxy at `/api/sanity-query`. The site calls it when a direct browser request to Sanity fails. It reads `VITE_SANITY_PROJECT_ID`, `VITE_SANITY_DATASET`, and `VITE_SANITY_API_VERSION`.

Deploy the Studio from `studio-lotust/` with:

```bash
env -u npm_config_prefix bash ./scripts/run-with-nvm.sh deploy
```

That runs `sanity deploy`. `deploy-graphql` runs `sanity graphql deploy`.
