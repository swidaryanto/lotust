<img width="156" height="156" alt="Lotust Image x3" src="https://github.com/user-attachments/assets/59d5ab31-f374-4e95-a226-4eee974b80a6" />

Lotust is a personal portfolio site for Septian Widaryanto, built with React + TypeScript + Vite, with content managed in Sanity Studio.

## Project Structure

- `./src`: Frontend app (portfolio pages, project listing, CMS post renderer)
- `./src/lib/sanity.ts`: Sanity client setup for the frontend
- `./studio-lotust`: Sanity Studio (content editing workspace)

## Requirements

- Node `20.19.0` or newer `20.x`
- npm `10+`

```bash
nvm use
node -v
npm -v
```

## Frontend Setup (`.`)

1. Create local env file:

```bash
cp .env.example .env
```

2. Confirm env values:

```env
VITE_SANITY_PROJECT_ID=your-project-id
VITE_SANITY_DATASET=your-dataset
VITE_SANITY_API_VERSION=2025-01-01
```

3. Run frontend:

```bash
npm install
npm run dev
```

## Sanity Studio Setup (`./studio-lotust`)

```bash
cd studio-lotust
nvm use
npm install
npm run dev
```

## Content Flow

- Content is edited in local Studio (`studio-lotust`) and published to Sanity cloud dataset.
- Frontend reads published content from Sanity API/CDN.
- If CMS request fails or content is missing, frontend falls back to static project cards.

## Production Checklist

1. Frontend env vars in hosting match:
   - `VITE_SANITY_PROJECT_ID=your-project-id`
   - `VITE_SANITY_DATASET=your-dataset`
   - `VITE_SANITY_API_VERSION=2025-01-01`
2. Published content exists in Sanity dataset.
3. Sanity CORS includes:
   - `https://www.widaryanto.com`
   - `https://widaryanto.com`

## Useful Commands

From `.`:

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

From `./studio-lotust`:

```bash
npm run dev
npm run build
npm run deploy
npx sanity cors list
```
