// The lab homepage: a short intro, Brim as the featured project, then one
// even row per project. Edit the PROJECTS list below to add or change rows.

type Status = 'Shipped' | 'Live' | 'Prototype' | 'Local tool'

interface Project {
  name: string
  /** One line: what it does. */
  summary: string
  kind: string
  status: Status
  /** Optional link, e.g. a live demo. Leave out when there is none yet. */
  link?: { label: string; href: string }
}

const PROJECTS: Project[] = [
  {
    name: 'Tomat',
    summary:
      'A Pomodoro timer in the menu bar. Each theme draws the timer as a small piece of hardware: an amp, a stopwatch, a radio.',
    kind: 'Mac app',
    status: 'Shipped',
  },
  {
    name: 'mdtoppt',
    summary:
      'Turns Markdown into slides with a live preview, themes, speaker notes and PPTX export.',
    kind: 'Web app',
    status: 'Live',
    link: { label: 'Open', href: 'https://emditoppt.vercel.app/' },
  },
  {
    name: 'Font Playground',
    summary:
      'Pairs Google Fonts on a real article, not a specimen line, then copies the CSS for exactly what you used.',
    kind: 'Web app',
    status: 'Prototype',
  },
  {
    name: 'Audio to Text',
    summary:
      'Transcribes Indonesian interview recordings on my Mac, with speaker labels. No audio leaves the machine.',
    kind: 'Web app, runs offline',
    status: 'Local tool',
  },
  {
    name: 'Ilo',
    summary:
      'A journal organised by the hour of the day, so you can find what you were thinking at 9am or midnight.',
    kind: 'Web app',
    status: 'Prototype',
  },
]

export default function App() {
  return (
    <main className="lab">
      <header className="intro">
        <p className="eyebrow">
          <a href="https://widaryanto.com">Septian Widaryanto</a> · Lab
        </p>
        <h1>Things I design and build with AI, outside my day job.</h1>
        <p className="lede">
          Some are shipped, some are experiments. Case studies live on{' '}
          <a href="https://widaryanto.com">widaryanto.com</a>.
        </p>
      </header>

      <section className="featured" aria-labelledby="brim-title">
        <img
          className="featured-shot"
          src="./brim.png"
          alt="Brim's notch panel showing Claude and Grok Bot usage, music and tasks tabs"
          width={880}
          height={320}
        />
        <div className="featured-body">
          <p className="meta">
            <span>Mac app</span>
            <span className="status">Shipped</span>
          </p>
          <h2 id="brim-title">Brim</h2>
          <p>
            A Dynamic Island for the Mac. AI usage limits, music with synced
            lyrics, tasks and voice typing, living in the notch.
          </p>
          <p className="finding">
            I measured Whisper against Apple's speech engines for Indonesian
            voice typing. Whisper got the words right and cut the time to send
            from about 10 s to 2–3 s.
          </p>
          <a className="cta" href="./brim/voice-benchmark/">
            Read the benchmark →
          </a>
        </div>
      </section>

      <section aria-labelledby="projects-title">
        <h2 id="projects-title" className="section-title">
          Projects
        </h2>
        <ul className="projects">
          {PROJECTS.map((p) => (
            <li key={p.name} className="project">
              <div className="project-head">
                <h3>{p.name}</h3>
                <p className="meta">
                  <span>{p.kind}</span>
                  <span className="status">{p.status}</span>
                </p>
              </div>
              <p className="summary">{p.summary}</p>
              {p.link && (
                <a className="project-link" href={p.link.href}>
                  {p.link.label} ↗
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>

      <footer className="footer">
        <a href="https://widaryanto.com">← widaryanto.com</a>
      </footer>
    </main>
  )
}
