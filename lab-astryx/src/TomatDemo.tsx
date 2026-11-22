import { useEffect, useRef, useState, type ReactNode } from 'react'
import { demoPlayed, track } from './analytics.ts'
import './TomatDemo.css'

// A working Tomat in the browser. The timer really counts down: play/pause,
// −/+ change the time box by 5 minutes (like the app), and the six themes are
// redrawn in CSS from the app's own renders. The tick under the digits walks
// left to right as time passes; on Radio the dial needle does the same.

type ThemeId = 'midnight' | 'graphite' | 'graphite-light' | 'led' | 'radio' | 'stopwatch'

const THEMES: { id: ThemeId; name: string }[] = [
  { id: 'midnight', name: 'Midnight' },
  { id: 'graphite', name: 'Graphite' },
  { id: 'graphite-light', name: 'Graphite Light' },
  { id: 'led', name: 'LED' },
  { id: 'radio', name: 'Radio' },
  { id: 'stopwatch', name: 'Stopwatch' },
]

// No task named yet, as in the app's own notch renders: the device shows the
// placeholder and the notch shows "Task" with the pulse wave between.
const PLACEHOLDER = 'What are you working on?'
const NEXT = 'Reply emails'
const MIN = 5 * 60
const MAX = 60 * 60
const TICKS = 7

const pad = (n: number) => String(n).padStart(2, '0')
const fmt = (s: number) => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`
const today = new Date()
  .toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  .toUpperCase()


// LED digits: Tomat's 5x7 dot-matrix font (Digits.swift, DotMatrixText).
// Lit dots are 0.62 of the pitch; unlit dots stay faintly visible.
const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  ':': ['0', '0', '1', '0', '1', '0', '0'],
}

function DotMatrix({ text, pitch = 6.4 }: { text: string; pitch?: number }) {
  const rows: boolean[][] = Array.from({ length: 7 }, () => [])
  ;[...text].forEach((ch, i) => {
    const g = GLYPHS[ch]
    if (!g) return
    for (let r = 0; r < 7; r++) {
      if (i > 0) rows[r].push(false)
      rows[r].push(...[...g[r]].map((b) => b === '1'))
    }
  })
  const cols = rows[0].length
  const rad = (pitch * 0.62) / 2
  return (
    <svg className="tm-dots" width={cols * pitch} height={7 * pitch} aria-hidden="true">
      {rows.flatMap((row, r) =>
        row.map((on, c) => (
          <circle
            key={`${r}-${c}`}
            cx={c * pitch + pitch / 2}
            cy={r * pitch + pitch / 2}
            r={rad}
            opacity={on ? 1 : 0.06}
          />
        )),
      )}
    </svg>
  )
}

// Stopwatch digits: Tomat's 7-segment LCD (Digits.swift, SegmentText), with
// faint ghost segments and the same slight slant.
const SEGS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
}

function Segments({ text, height = 46 }: { text: string; height?: number }) {
  const h = height
  const t = h * 0.12
  const w = h * 0.52
  const gap = h * 0.13
  const colon = h * 0.22
  const half = h / 2
  let x = 0
  const parts: ReactNode[] = []
  ;[...text].forEach((ch, i) => {
    if (ch === ':') {
      for (const y of [h * 0.3, h * 0.66]) {
        parts.push(<rect key={`${i}-${y}`} x={x + (colon - t) / 2} y={y - t / 2} width={t} height={t} />)
      }
      x += colon + gap
      return
    }
    const lit = SEGS[ch] ?? ''
    const segs: [string, number, number, number, number][] = [
      ['a', x + t * 0.6, 0, w - t * 1.2, t],
      ['g', x + t * 0.6, half - t / 2, w - t * 1.2, t],
      ['d', x + t * 0.6, h - t, w - t * 1.2, t],
      ['f', x, t * 0.6, t, half - t * 0.9],
      ['b', x + w - t, t * 0.6, t, half - t * 0.9],
      ['e', x, half + t * 0.3, t, half - t * 0.9],
      ['c', x + w - t, half + t * 0.3, t, half - t * 0.9],
    ]
    for (const [name, sx, sy, sw, sh] of segs) {
      parts.push(
        <rect
          key={`${i}-${name}`}
          x={sx}
          y={sy}
          width={sw}
          height={sh}
          rx={t * 0.35}
          opacity={lit.includes(name) ? 1 : 0.07}
        />,
      )
    }
    x += w + gap
  })
  const total = x - gap
  return (
    <svg className="tm-segs" width={total + h * 0.1} height={h} aria-hidden="true">
      <g transform={`matrix(1 0 -0.08 1 ${h * 0.08} 0)`}>{parts}</g>
    </svg>
  )
}

const PlayIcon = ({ running }: { running: boolean }) =>
  running ? (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
      <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4.5 2.6v10.8a.6.6 0 0 0 .9.5l8.6-5.4a.6.6 0 0 0 0-1L5.4 2.1a.6.6 0 0 0-.9.5z" />
    </svg>
  )

export default function TomatDemo() {
  const [theme, setTheme] = useState<ThemeId>('midnight')
  const [duration, setDuration] = useState(25 * 60)
  const [elapsed, setElapsed] = useState(0)
  const [running, setRunning] = useState(false)
  // Clicking the notch hides the main window; clicking again brings it back.
  const [windowHidden, setWindowHidden] = useState(false)
  const last = useRef(0)

  const remaining = Math.max(0, duration - elapsed)
  const done = remaining === 0
  // Stops by itself at 00:00: the clock only ticks while running and not done.
  const ticking = running && !done

  useEffect(() => {
    if (!ticking) return
    last.current = performance.now()
    const id = window.setInterval(() => {
      const now = performance.now()
      const dt = (now - last.current) / 1000
      last.current = now
      setElapsed((e) => e + dt)
    }, 250)
    return () => window.clearInterval(id)
  }, [ticking])


  const progress = duration ? Math.min(1, elapsed / duration) : 0
  const activeTick = Math.min(TICKS - 1, Math.floor(progress * TICKS))
  const time = fmt(remaining)

  const toggle = () => {
    if (done) {
      setElapsed(0)
      setRunning(true)
      return
    }
    setRunning((r) => !r)
  }
  const adjust = (min: number) =>
    setDuration((d) => {
      const next = Math.min(MAX, Math.max(MIN, d + min * 60))
      if (elapsed >= next) setElapsed(Math.max(0, next - 1))
      return next
    })

  const status = done ? 'Done' : ticking ? 'Focusing' : elapsed > 0 ? 'Paused' : 'Ready'

  const minus = (
    <button type="button" className="tm-key tm-minus" onClick={() => adjust(-5)} aria-label="Remove 5 minutes">
      <span aria-hidden="true">−</span>
    </button>
  )
  const plus = (
    <button type="button" className="tm-key tm-plus" onClick={() => adjust(5)} aria-label="Add 5 minutes">
      <span aria-hidden="true">+</span>
    </button>
  )
  const play = (
    <button
      type="button"
      className="tm-key tm-play"
      onClick={toggle}
      aria-label={ticking ? 'Pause' : 'Start'}
    >
      <PlayIcon running={ticking} />
    </button>
  )
  const ticks = (
    <div className="tm-ticks" aria-hidden="true">
      {Array.from({ length: TICKS }, (_, i) => (
        <i key={i} className={i === activeTick ? 'on' : undefined} />
      ))}
    </div>
  )
  const digits =
    theme === 'led' ? (
      <div className="tm-digits" role="timer" aria-label={time}>
        <DotMatrix text={time} />
      </div>
    ) : theme === 'stopwatch' ? (
      <div className="tm-digits" role="timer" aria-label={time}>
        <Segments text={time} />
      </div>
    ) : (
      <div className="tm-digits">{time}</div>
    )

  let device
  if (theme === 'radio') {
    const total = duration / 60
    const marks = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60].filter((m) => m <= total)
    device = (
      <div className="tm-device">
        <div className="tm-dial" aria-hidden="true">
          <div className="tm-dial-scale">
            {marks.map((m) => (
              <span key={m} style={{ left: `${(m / total) * 100}%` }}>
                {m}
              </span>
            ))}
            <div className="tm-dial-ticks" style={{ ['--n' as string]: total }} />
            <div className="tm-needle" style={{ left: `${progress * 100}%` }} />
          </div>
        </div>
        <div className="tm-radio-row">
          <div>
            <p className="tm-label tm-placeholder">{PLACEHOLDER}</p>
            {digits}
          </div>
          <div className="tm-radio-keys">
            {minus}
            {plus}
            {play}
          </div>
        </div>
        <div className="tm-speaker" aria-hidden="true" />
      </div>
    )
  } else if (theme === 'stopwatch') {
    device = (
      <div className="tm-device">
        <div className="tm-pushers">
          <button type="button" className="tm-pusher" onClick={() => adjust(-5)} aria-label="Remove 5 minutes">
            <i />
            <span>−5</span>
          </button>
          <button type="button" className="tm-pusher start" onClick={toggle} aria-label={ticking ? 'Pause' : 'Start'}>
            <i />
            <span>{ticking ? 'STOP' : 'START'}</span>
          </button>
          <button type="button" className="tm-pusher" onClick={() => adjust(5)} aria-label="Add 5 minutes">
            <i />
            <span>+5</span>
          </button>
        </div>
        <div className="tm-body">
          <div className="tm-screen">
            <p className="tm-date">{today}</p>
            <p className="tm-label tm-placeholder">{PLACEHOLDER}</p>
            {digits}
            {ticks}
          </div>
          <p className="tm-brand">TOMAT</p>
        </div>
      </div>
    )
  } else {
    device = (
      <div className="tm-device">
        <p className="tm-date">{today}</p>
        <div className="tm-screen">
          <p className="tm-label tm-placeholder">{PLACEHOLDER}</p>
          {digits}
          {ticks}
        </div>
        <div className="tm-controls">
          {theme === 'midnight' && (
            <div className="tm-vu" aria-hidden="true">
              {Array.from({ length: 10 }, (_, i) => (
                <i key={i} className={ticking && i < 3 + ((Math.floor(elapsed * 4) * 7) % 6) ? 'on' : undefined} />
              ))}
            </div>
          )}
          {minus}
          {play}
          {plus}
          {theme === 'led' && <div className="tm-grille" aria-hidden="true" />}
        </div>
      </div>
    )
  }

  return (
    <div
      className={`tomat-stage tm-${theme}-accent`}
      onPointerDownCapture={() => demoPlayed('tomat')}
      onKeyDownCapture={() => demoPlayed('tomat')}
    >
      {/* Desktop top edge: menu bar, Tomat's menu bar icon and the notch strip.
          Like the app, the strip is always there; it glows while the timer runs. */}
      <div className="tm-desk">
        <div className="tm-menubar" aria-hidden="true">
          <span>
            <b>Finder</b> <span className="tm-menus">File Edit View Go</span>
          </span>
          <span className="tm-menuicon">
            <svg viewBox="0 0 16 16">
              <path d="M8 4.2c3.3 0 5.6 2 5.6 4.9S11.3 14 8 14s-5.6-2-5.6-4.9S4.7 4.2 8 4.2z" />
              <path d="M8 4.6 6.4 2.8M8 4.6l1.8-1.6M8 4.6V2" className="stem" />
            </svg>
            <span className="tm-menutime">{time}</span>
          </span>
        </div>
        {/* Matches Tomat's NotchStripFace: "Task", the Bars pulse, the clock, and
            the border beam always travelling round the edge. Colours per theme
            come from NotchPalette. Click it to hide or show the window. */}
        <div className={`tm-notch${ticking ? " tm-live" : ""}`}>
          <button
            type="button"
            className="tm-notch-hit"
            onClick={() => setWindowHidden((h) => !h)}
            aria-label={windowHidden ? 'Show the Tomat window' : 'Hide the Tomat window'}
          />
          <span className="tm-beam" aria-hidden="true" />
          <span className="tm-notch-title">Task</span>
          <span className="tm-bars" aria-hidden="true">
            {Array.from({ length: 9 }, (_, i) => (
              <i key={i} style={{ animationDelay: `${-((i * 173) % 700)}ms` }} />
            ))}
          </span>
          <span className="tm-notch-time">{time}</span>
        </div>
      </div>
      <div className={`tm-window-slot${windowHidden ? ' is-hidden' : ''}`}>
        <div
          className={`tm-window tm-${theme}${ticking ? ' is-running' : ''}`}
          aria-hidden={windowHidden}
          inert={windowHidden}
        >
          {device}
          <div className="tm-footer">
            <p>
              <span className={`tm-dot ${status.toLowerCase()}`} />
              <b>{status}</b>
              <span className="tm-session">Session 1 of 4</span>
            </p>
            <p>
              <span className="tm-dim">Up next</span> <b className="tm-next">{NEXT}</b>
            </p>
          </div>
        </div>
        {windowHidden && (
          <button type="button" className="tm-reopen" onClick={() => setWindowHidden(false)}>
            Window hidden. Click the notch to bring it back.
          </button>
        )}
      </div>
      <div className="tomat-themes" role="group" aria-label="Tomat themes">
        {THEMES.map((t) => (
          <button key={t.id} type="button" aria-pressed={t.id === theme} onClick={() => {
              if (t.id !== theme) track('theme_switched', { theme: t.id })
              setTheme(t.id)
            }}>
            {t.name}
          </button>
        ))}
      </div>
      <p className="tomat-hint">Press play to start. Click the notch to hide or show the window.</p>
    </div>
  )
}
