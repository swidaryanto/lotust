import React from 'react'
import ReactDOM from 'react-dom/client'
import posthog from 'posthog-js'
import { PostHogProvider } from '@posthog/react'
import { trackOutboundLinks } from './analytics'
import '@fontsource-variable/google-sans-flex'
import '@fontsource-variable/inter/wght.css'
import App from './App.tsx'
import './index.css'

const productionHosts = new Set(['www.widaryanto.com', 'widaryanto.com'])

if (!productionHosts.has(window.location.hostname)) {
  const robotsMeta = document.createElement('meta')
  robotsMeta.name = 'robots'
  robotsMeta.content = 'noindex, nofollow'
  document.head.appendChild(robotsMeta)
}

// Initialize React Grab for development
if (import.meta.env.DEV) {
  // Optional local helper. Use runtime import indirection so Vite doesn't try
  // to resolve "react-grab" when the package is not installed.
  type ReactGrabModule = { init?: () => void }
  const dynamicImport = new Function('s', 'return import(s)') as (s: string) => Promise<ReactGrabModule>
  dynamicImport('react-grab')
    .then((module) => module.init?.())
    .catch(() => {
      // no-op when react-grab is not installed locally
    })
}

// Public project key (safe to ship in the browser). Env var can override it.
const posthogToken =
  import.meta.env.VITE_POSTHOG_PROJECT_TOKEN || 'phc_kANsCANYyN8Td3M7zpQiAeQawirr2GYLPGvgr8NMsCtP'

// Only track the real site, not localhost or Vercel previews.
if (productionHosts.has(window.location.hostname)) {
  posthog.init(posthogToken, {
    // Sent through our own domain (see vercel.json) so ad blockers don't drop it.
    api_host: import.meta.env.VITE_POSTHOG_HOST || '/ingest',
    ui_host: 'https://us.posthog.com',
    defaults: '2026-05-30',
    session_recording: { maskAllInputs: true },
  })
  trackOutboundLinks()
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PostHogProvider client={posthog}>
      <App />
    </PostHogProvider>
  </React.StrictMode>,
)
