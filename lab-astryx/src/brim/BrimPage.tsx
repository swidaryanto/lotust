import BrimDemo from '../BrimDemo.tsx'
import MetalButton from '../MetalButton.tsx'
import { track } from '../analytics.ts'

// ---- Edit these when the Gumroad product is ready -------------------------
// Paste the Gumroad product link here. While it's empty, the buy button
// becomes "Get notified" and opens an email instead.
const GUMROAD_URL = ''
const BETA_PRICE = '$5'
const LAUNCH_PRICE = '$15'
const CONTACT_EMAIL = 'septianwidaryanto@gmail.com'
// ---------------------------------------------------------------------------

const notifyHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Brim paid beta')}&body=${encodeURIComponent(
  'Hi Septian, please let me know when the Brim paid beta opens.',
)}`

const FEATURES = [
  {
    title: 'AI usage, at a glance',
    body: 'Claude and Grok Bot limits as small pills in the menu bar, with alerts at 80% and 95% and a countdown until your limit resets.',
  },
  {
    title: 'Music with synced lyrics',
    body: 'Whatever is playing, YouTube Music in Chrome included. The notch shows the line being sung; hover for a mini player.',
  },
  {
    title: 'Todoist and Reminders',
    body: 'Today and overdue in one list. Tick to complete, or add "Call the bank 14.30" in one line. Due tasks pop out of the notch.',
  },
  {
    title: 'Voice typing in Indonesian and English',
    body: 'Press 🌐 twice and talk. Whisper runs locally on your Mac, removes fillers, and types wherever your cursor is.',
  },
]

const FAQ = [
  {
    q: 'Brim is open source. Why pay?',
    a: 'The code stays free under the MIT licence, and you can build it yourself with Xcode. The paid beta is the ready-to-run app: download, open, done, plus every 1.x update. It also funds the time I spend on Brim.',
  },
  {
    q: 'Does my voice leave my Mac?',
    a: 'Whisper runs on your Mac and writes the final text there. The optional AI clean-up also runs on-device.',
  },
  {
    q: 'What do I need?',
    a: 'macOS 14 or newer (tested on Apple Silicon). For Claude usage, Claude Code signed in with a Claude subscription. Voice typing needs macOS 26 or newer.',
  },
  {
    q: 'Is the price really one-time?',
    a: `Yes. Pay ${BETA_PRICE} once during the beta. The price goes up to ${LAUNCH_PRICE} at 1.0, and beta buyers keep every 1.x update.`,
  },
]

export default function BrimPage() {
  const open = GUMROAD_URL !== ''
  const buyHref = open ? GUMROAD_URL : notifyHref
  const buyLabel = open ? `Get the paid beta · ${BETA_PRICE}` : 'Notify me by email'

  return (
    <main className="brim-page">
      <nav className="brim-nav">
        <a href="../">← Lab</a>
        <a href="https://widaryanto.com">widaryanto.com</a>
      </nav>

      <header className="brim-hero">
        <p className="eyebrow">macOS notch app · Early beta</p>
        <h1>Brim</h1>
        <p className="brim-lede">AI limits, music lyrics, tasks, and voice typing — tucked into your Mac's notch.</p>
      </header>

      <section className="brim-demo-wrap" aria-label="Try Brim">
        <BrimDemo />
        <p className="demo-caption">Interactive preview — hover the notch, click around, or test voice typing.</p>
        <div className="demo-cta">
          <div className="demo-cta-copy">
            <p className="demo-cta-title">
              {open ? `Get Brim for your Mac (${BETA_PRICE})` : 'Want Brim on your Mac?'}
            </p>
            <p className="demo-cta-note">
              {open
                ? `One-time purchase (${LAUNCH_PRICE} at 1.0) · ready-to-run app + all 1.x updates`
                : `${BETA_PRICE} one-time beta (${LAUNCH_PRICE} at 1.0) · Ready-to-run app + all 1.x updates.`}
            </p>
          </div>
          <MetalButton className="buy" href={buyHref} onClick={() => track('notify_clicked', { gumroad: open })}>
            {buyLabel}
          </MetalButton>
        </div>
      </section>

      <section className="brim-features" aria-labelledby="features-title">
        <h2 id="features-title" className="section-title">
          What it does
        </h2>
        <ul>
          {FEATURES.map((f) => (
            <li key={f.title}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="brim-proof" aria-labelledby="proof-title">
        <h2 id="proof-title" className="section-title">
          Measured, not guessed
        </h2>
        <p>
          I tested Whisper against Apple's speech engines for Indonesian voice typing. Whisper got the words right
          (&ldquo;ketiga&rdquo;, not &ldquo;tiga&rdquo;) and cut the time to send from about 10 s to 2–3 s.
        </p>
        <a href="./voice-benchmark/">Read the benchmark →</a>
      </section>

      <section className="brim-price" aria-labelledby="price-title">
        <h2 id="price-title" className="section-title">
          Paid beta
        </h2>
        <div className="price-card">
          <p className="price">
            {BETA_PRICE}
            <span> one-time</span>
          </p>
          <p className="price-later">
            Goes up to {LAUNCH_PRICE} at 1.0
          </p>
          <ul>
            <li>The ready-to-run app, no Xcode needed</li>
            <li>Every 1.x update</li>
            <li>A direct line to me for bugs and ideas</li>
          </ul>
          <MetalButton className="buy" href={buyHref} onClick={() => track('notify_clicked', { gumroad: open })}>
            {buyLabel}
          </MetalButton>
          {!open && (
            <p className="price-note">
              Beta isn't open yet — clicking opens a pre-filled email so I can ping you first.
            </p>
          )}
        </div>
      </section>

      <section className="brim-faq" aria-labelledby="faq-title">
        <h2 id="faq-title" className="section-title">
          Questions
        </h2>
        <dl>
          {FAQ.map((item) => (
            <div key={item.q}>
              <dt>{item.q}</dt>
              <dd>{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="footer">
        Made by <a href="https://widaryanto.com">Septian Widaryanto</a> · <a href="../">More in the Lab</a>
      </footer>
    </main>
  )
}
