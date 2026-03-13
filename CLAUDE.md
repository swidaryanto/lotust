# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

**lotust** is a personal portfolio website built with React, TypeScript, and Vite. It showcases projects, a resume, and an activity space with a tab-based navigation system.

## Common Commands

**Development:**
```bash
npm run dev          # Start Vite dev server (HMR enabled)
npm run build        # Build for production (TypeScript check + Vite bundle)
npm run lint         # Run ESLint on all ts/tsx files, fail on warnings
npm run preview      # Preview production build locally
```

## Project Architecture

### Core Structure
- **Entry point**: `src/main.tsx` → mounts React app to `#root` in `index.html`
- **Root component**: `src/App.tsx` – manages tab navigation and page routing via URL search params

### Navigation System
The app uses client-side routing with `window.history.pushState()` to manage state:
- **URL param `?tab=`**: Controls which main tab is displayed (`home`, `resume`, `activity`)
- **URL param `?page=`**: Controls detailed page views within tabs (e.g., `promo-visibility`, `chatgpt-coming-soon`, `cms-post:what-is-flowchart`)
- **Logic**: When a page is selected, the Hero component is hidden and only the page content is shown. Clicking "Back to Projects" clears the page param.

### Component Organization
Located in `src/components/`:
- **Hero.tsx** – Navigation bar and intro text (shown when no page is selected)
- **StudyCases.tsx** – Home tab, displays project cards
- **Resume.tsx** – Resume tab content
- **ActivitySpace.tsx** – Activity Space tab content
- **PromoVisibility.tsx** – Detailed project page for the promo visibility project
- **CmsPostPage.tsx** – Renders CMS-driven posts (Sanity), with a fallback to Promo Visibility for the promo slug
- **ComingSoon.tsx** – Placeholder for upcoming content

Each component with visual styling has a corresponding `.css` file (e.g., `Hero.tsx` has `Hero.css`).

### CMS Content (Sanity)
- **Sanity posts** are fetched in `CmsPostPage.tsx` using the `cms-post:` prefix in `?page=`.
- If Sanity is not configured, CMS pages show a "Post not found or not published" message, except the promo slug which falls back to `PromoVisibility`.

### Styling
- **Global styles**: `src/index.css` – defines CSS variables (fonts, colors), utilities (`.container` class with responsive padding)
- **Design**: Light mode palette with system fonts, 800px max-width container, responsive at 768px breakpoint
- **Component styles**: Scoped to individual components via CSS imports

### State Management
Minimal state in `App.tsx`:
- `activeTab` – currently selected tab from URL or defaults to 'home'
- `currentPage` – currently selected detailed page from URL or null

## Development Notes

- **TypeScript**: Strict mode enabled (`noUnusedLocals`, `noUnusedParameters`, etc.)
- **Dependencies**: React 18, @mui/base for base UI components, clsx for conditional className
- **ESLint**: Uses react-refresh plugin rules; warns on components that export non-component values
- **Build**: Vite with React plugin for fast HMR during development

---

## For Septian: Design Workflow Guidelines

**About you**: Senior Product Designer with no coding experience. This site (widaryanto.com) showcases the lotust project portfolio.

### Key Principles for Improvements

1. **SMALL CHANGES ONLY** – No rebuilds needed, just iterate quickly on design/styling
2. **Desktop hover animations** – Smooth, subtle interactions that enhance UX without being distracting
3. **Better section hierarchy** – Use proper h1/h2 heading levels for accessibility and clarity
4. **Keep styling simple** – Use existing CSS variables and utilities; maintain the minimal aesthetic

### How Claude Code Should Respond to Your Requests

When you ask for improvements, Claude will follow this format:

```
CHANGE: [1 sentence describing what will change]
WHY: [benefit or reason for the change]
CODE: [exact code to copy-paste]
TEST: [how to see the change live in your browser]
```

**Example:**
```
CHANGE: Add a subtle hover effect to project cards that lifts them slightly.
WHY: Gives users visual feedback that cards are interactive and improves perceived quality.
CODE: [CSS code here]
TEST: Hover over a project card on the home tab—it should float up slightly.
```

### Explanations: Keep It Simple

Claude Code will explain every line of code as if you're 5 years old—no jargon, just clear and simple language. The goal is to help you understand what's changing and why.

---
