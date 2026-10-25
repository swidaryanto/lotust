import React from 'react'
import ReactDOM from 'react-dom/client'
import posthog from 'posthog-js'
import { PostHogProvider } from '@posthog/react'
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

const posthogToken = import.meta.env.VITE_POSTHOG_PROJECT_TOKEN
const posthogHost = import.meta.env.VITE_POSTHOG_HOST || 'https://us.i.posthog.com'

if (posthogToken) {
  posthog.init(posthogToken, {
    api_host: posthogHost,
    defaults: '2026-05-30',
  })
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PostHogProvider client={posthog}>
      <App />
    </PostHogProvider>
  </React.StrictMode>,
)
