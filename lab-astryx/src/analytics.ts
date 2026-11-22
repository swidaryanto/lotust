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
