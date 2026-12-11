import BrimDemo from './BrimDemo.tsx'
import TomatDemo from './TomatDemo.tsx'

import { lazy, Suspense, useEffect } from 'react'
import { EXPERIMENTS, findExperiment, type Experiment } from './experiments.ts'
import { findProject, PROJECTS, type Project } from './projects.ts'
import { track } from './analytics.ts'

const TomatoSprite = lazy(() => import('./TomatoSprite.tsx'))

// External links only (Ilo, mdtoppt, Font Playground), not ./brim/.
const outbound = (p: Project) => {
  if (p.link?.href.startsWith('http')) track('outbound_link', { project: p.slug })
}

// The lab homepage: a short intro, featured projects, then one row per
// project. ?p=<slug> is a project page. ?e=<slug> is an experiment.
// Edit projects in projects.ts and experiments in experiments.ts.

export default function App() {
  const params = new URLSearchParams(window.location.search)
  const project = findProject(params.get('p'))
  if (project) return <ProjectPage project={project} />
  const experiment = findExperiment(params.get('e'))
  if (experiment) return <ExperimentPage experiment={experiment} />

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
        <BrimDemo />
        <div className="featured-body">
          <p className="meta">
            <span>Mac app</span>
            <span className="status">Beta</span>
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
          <p className="cta-row">
            <a className="cta" href="./brim/">
              Join the Brim beta list →
            </a>
            <a href="./brim/voice-benchmark/">Read the benchmark</a>
          </p>
        </div>
      </section>

      <section className="featured" aria-labelledby="tomat-title">
        <TomatDemo />
        <div className="featured-body">
          <p className="meta">
            <span>Mac app</span>
            <span className="status">Beta</span>
          </p>
          <h2 id="tomat-title">Tomat</h2>
          <p>
            A Pomodoro timer in the menu bar. Each theme draws the timer as a
            small piece of hardware, with focus music and a notch that pulses
            to the song.
          </p>
          <p className="cta-row">
            <a className="cta" href="?p=tomat">
              How it's built →
            </a>
          </p>
        </div>
      </section>

      <section aria-labelledby="projects-title">
        <h2 id="projects-title" className="section-title">
          More projects
        </h2>
        <ul className="projects">
          {PROJECTS.filter((p) => !p.featured).map((p) => (
            <li key={p.slug} className="project">
              <div className="project-head">
                <h3>
                  <a href={`?p=${p.slug}`}>{p.name}</a>
                </h3>
                <p className="meta">
                  <span>{p.kind}</span>
                  <span className="status">{p.status}</span>
                </p>
              </div>
              <p className="summary">{p.summary}</p>
              <p className="project-links">
                <a className="project-link" href={`?p=${p.slug}`}>
                  How it's built →
                </a>
                {p.link && (
                  <a className="project-link" href={p.link.href} onClick={() => outbound(p)}>
                    {p.link.label} ↗
                  </a>
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="experiments" aria-labelledby="experiments-title">
        <h2 id="experiments-title" className="section-title">
          Experiments
        </h2>
        <ul className="projects">
          {EXPERIMENTS.map((e) => (
            <li key={e.slug} className="project">
              <div className="project-head">
                <h3>
                  <a href={`?e=${e.slug}`}>{e.name}</a>
                </h3>
                <p className="meta">
                  <span>Sketch</span>
                </p>
              </div>
              <p className="summary">{e.summary}</p>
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

function ExperimentPage({ experiment: e }: { experiment: Experiment }) {
  useEffect(() => {
    document.title = `${e.name} · Lab · Septian Widaryanto`
    track('experiment_opened', { experiment: e.slug })
  }, [e.name, e.slug])
  return (
    <main className="lab project-page">
      <nav className="eyebrow">
        <a href="./">← Lab</a>
      </nav>
      <header className="intro">
        <h1>{e.name}</h1>
        <p className="lede">{e.summary}</p>
      </header>
      {e.slug === 'tomato' ? (
        <Suspense
          fallback={
            <div className="tomato-stage">
              <div className="tomato-canvas" />
            </div>
          }
        >
          <TomatoSprite />
        </Suspense>
      ) : null}
      <footer className="footer">
        <a href="./">← More in the Lab</a>
      </footer>
    </main>
  )
}

function ProjectPage({ project: p }: { project: Project }) {
  useEffect(() => {
    document.title = `${p.name} · Lab · Septian Widaryanto`
    track('project_opened', { project: p.slug })
  }, [p.name, p.slug])
  return (
    <main className="lab project-page">
      <nav className="eyebrow">
        <a href="./">← Lab</a>
      </nav>
      <header className="intro">
        <p className="meta">
          <span>{p.kind}</span>
          <span className="status">{p.status}</span>
        </p>
        <h1>{p.name}</h1>
        <p className="lede">{p.summary}</p>
        {p.link && (
          <p className="cta-row">
            <a className="cta" href={p.link.href} onClick={() => outbound(p)}>
              {p.link.label} ↗
            </a>
          </p>
        )}
      </header>

      <section aria-labelledby="features-title">
        <h2 id="features-title" className="section-title">
          What it does
        </h2>
        <ul className="bullets">
          {p.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="build-title">
        <h2 id="build-title" className="section-title">
          How it's built
        </h2>
        <ul className="bullets">
          {p.build.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </section>

      <footer className="footer">
        <a href="./">← More in the Lab</a>
      </footer>
    </main>
  )
}
