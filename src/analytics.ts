import posthog from 'posthog-js'

// Named events. posthog.capture does nothing until init (production only),
// so these are safe to call locally and on previews.
export const track = (event: string, props?: Record<string, unknown>) =>
  posthog.capture(event, props)

// One listener for every link that leaves the site, so new links are tracked
// without extra code.
export function trackOutboundLinks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
    if (!a) return
    const href = a.getAttribute('href') || ''
    const isMail = href.startsWith('mailto:')
    if (!isMail && (a.host === window.location.host || !a.protocol.startsWith('http'))) return
    track('outbound_link', {
      label: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 80),
      to: isMail ? 'email' : a.host,
    })
  }, { capture: true })
}
