import posthog from 'posthog-js'

// Same PostHog project as widaryanto.com (public key). Only on the live lab.
if (window.location.hostname === 'lab.widaryanto.com') {
  posthog.init('phc_kANsCANYyN8Td3M7zpQiAeQawirr2GYLPGvgr8NMsCtP', {
    // Sent through lab's own domain (Caddy /ingest proxy) so ad blockers don't drop it.
    api_host: '/ingest',
    ui_host: 'https://us.posthog.com',
    defaults: '2026-05-30',
    session_recording: { maskAllInputs: true },
  })
}

// Named events. posthog.capture is a no-op until init, so these are safe locally.
const played = new Set<string>()

/** First real interaction with a demo; sent once per page load per demo. */
export function demoPlayed(demo: 'brim' | 'tomat') {
  if (played.has(demo)) return
  played.add(demo)
  posthog.capture('demo_played', { demo })
}

export const track = (event: string, props?: Record<string, unknown>) => posthog.capture(event, props)
