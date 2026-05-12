# Lotust

Personal portfolio site for [widaryanto.com](https://www.widaryanto.com).

Stack:
- Frontend: React + TypeScript + Vite
- CMS: Sanity Studio (`studio-lotust`)

## Repo Structure

- `src/` frontend pages and components
- `src/lib/sanity.ts` Sanity client config
- `studio-lotust/` Sanity Studio for editing content

## Requirements

- Node `>=20.19.0`
- npm `>=10`

## Quick Start

Frontend:

```bash
cp .env.example .env
npm install
npm run dev
```

Required env:

```env
VITE_SANITY_PROJECT_ID=your-project-id
VITE_SANITY_DATASET=your-dataset
VITE_SANITY_API_VERSION=2025-01-01
```

Studio:

```bash
cd studio-lotust
npm install
npm run dev
```

## Commands

Frontend (`/`):

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

Studio (`/studio-lotust`):

```bash
npm run dev
npm run build
npm run deploy
```

## Content Flow

1. Write and publish content in Sanity Studio.
2. Frontend reads published content from Sanity API/CDN.
3. If CMS content is unavailable, frontend falls back to static cards.
