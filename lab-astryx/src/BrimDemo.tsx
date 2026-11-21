// A live, clickable copy of Brim's notch panel for the lab page.
// Sizes, colours and timing come from Brim's SwiftUI code (QuotaPanel,
// PanelTabs, VoiceIslandView). All data here is made up for the demo.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import './BrimDemo.css'

type Mode = 'closed' | 'panel' | 'voice'
type Tab = 'usage' | 'music' | 'tasks'
type VoicePhase = 'listening' | 'finishing' | 'sent'

const LYRICS = [
  'Lampu kota pelan-pelan padam',
  'kita masih di jalan pulang',
  'radio memutar lagu lama',
  'yang dulu kita hafal bersama',
]

// What the user "says" (with a filler and a repeated word), then the
// clean text Brim types. Ends with "kirim", so it also presses Enter.
const SPOKEN = 'eh oke nanti nanti aku kirim file desainnya jam empat ya kirim'.split(' ')
const CLEAN = 'Oke, nanti aku kirim file desainnya jam empat ya.'

const INITIAL_TASKS = [
  { id: 1, title: 'Review Odoo form spec', due: 'Overdue · Yesterday', overdue: true, done: false },
  { id: 2, title: 'Standup', due: 'Today 09.15', overdue: false, done: false },
  { id: 3, title: 'Share lab link with the team', due: 'Today 14.30', overdue: false, done: false },
]

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function BrimDemo() {
  const [mode, setMode] = useState<Mode>(() => (prefersReducedMotion() ? 'panel' : 'closed'))
  const [tab, setTab] = useState<Tab>('usage')
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [lyric, setLyric] = useState(0)
  const [progress, setProgress] = useState(38)
  const [playing, setPlaying] = useState(true)
  const [voicePhase, setVoicePhase] = useState<VoicePhase>('listening')
  const [wordCount, setWordCount] = useState(0)
  const [voiceSeconds, setVoiceSeconds] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)

  const stageRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const timers = useRef<number[]>([])

  // Open the panel by itself the first time the demo scrolls into view.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    if (prefersReducedMotion()) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const id = window.setTimeout(() => setMode((m) => (m === 'closed' ? 'panel' : m)), 700)
          timers.current.push(id)
          observer.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  // The black shape follows the real height of what's inside it.
  useLayoutEffect(() => {
    const el = contentRef.current
    if (!el) return
    const update = () => setContentHeight(Math.ceil(el.getBoundingClientRect().height))
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [mode])

  // Music: the song moves on and the lyric line slides up.
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => {
      setLyric((i) => (i + 1) % LYRICS.length)
      setProgress((p) => (p >= 96 ? 4 : p + 3))
    }, 2600)
    return () => window.clearInterval(id)
  }, [playing])

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), [])

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const playVoice = () => {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
    setMode('voice')
    setVoicePhase('listening')
    setWordCount(0)
    setVoiceSeconds(0)
    const step = 300
    SPOKEN.forEach((_, i) => later(600 + i * step, () => setWordCount(i + 1)))
    for (let s = 1; s <= 5; s++) later(s * 1000, () => setVoiceSeconds(s))
    const stopAt = 600 + SPOKEN.length * step + 300
    later(stopAt, () => setVoicePhase('finishing'))
    later(stopAt + 900, () => setVoicePhase('sent'))
    later(stopAt + 3600, () => setMode('panel'))
  }

  const overdue = tasks.some((t) => t.overdue && !t.done)
  const open = mode !== 'closed'
  const islandHeight = open ? contentHeight + 28 : 32

  return (
    <div className="brim-stage" ref={stageRef}>
      <div className="menubar" aria-hidden="true">
        <span className="menubar-left">
          <b>Finder</b> File Edit View Go
        </span>
        <span className="menubar-right">Sat 21 Nov 10.03</span>
      </div>

      <div
        className={`island island-${mode}`}
        style={{ height: islandHeight }}
        role="group"
        aria-label="Brim demo"
      >
        {mode === 'closed' && (
          <button className="island-closed" onClick={() => setMode('panel')} aria-label="Open Brim panel">
            <span className="mini-art" />
            <WaveBars playing={playing} />
          </button>
        )}

        <div className="island-content" ref={contentRef} data-visible={open}>
          {mode === 'panel' && (
            <>
              <div className="tabs" role="tablist" aria-label="Brim tabs">
                <TabButton id="usage" tab={tab} setTab={setTab} label="Usage">
                  <GaugeIcon />
                </TabButton>
                <TabButton id="music" tab={tab} setTab={setTab} label="Now Playing" dot={playing ? 'green' : undefined}>
                  <NoteIcon />
                </TabButton>
                <TabButton id="tasks" tab={tab} setTab={setTab} label="Tasks" dot={overdue ? 'red' : undefined}>
                  <ListIcon />
                </TabButton>
                <button className="close" onClick={() => setMode('closed')} aria-label="Close panel">
                  ×
                </button>
              </div>

              {tab === 'usage' && (
                <div className="usage">
                  <UsageColumn
                    logo={<ClaudeMascot />}
                    name="Claude"
                    plan="Team"
                    label="5 hours remaining"
                    value={67}
                    reset="Resets Sat 1.49"
                  />
                  <UsageColumn
                    logo={<GrokMark />}
                    name="Grok Bot"
                    plan="Premium"
                    label="Weekly remaining"
                    value={94}
                    reset="Resets Thu 11.53"
                  />
                </div>
              )}

              {tab === 'music' && (
                <div className="music">
                  <div className="music-row">
                    <span className="art" />
                    <div className="music-meta">
                      <strong>Jalan Pulang</strong>
                      <span>Demo Band</span>
                    </div>
                    <button
                      className="play"
                      onClick={() => setPlaying((p) => !p)}
                      aria-label={playing ? 'Pause' : 'Play'}
                    >
                      {playing ? <PauseIcon /> : <PlayIcon />}
                    </button>
                  </div>
                  <div className="lyric" aria-live="polite">
                    <span key={lyric}>{LYRICS[lyric]}</span>
                  </div>
                  <div className="seek">
                    <span style={{ width: `${progress}%` }} />
                  </div>
                </div>
              )}

              {tab === 'tasks' && (
                <ul className="tasks">
                  {tasks.map((t) => (
                    <li key={t.id} data-done={t.done}>
                      <button
                        className="check"
                        aria-pressed={t.done}
                        aria-label={`Complete ${t.title}`}
                        onClick={() =>
                          setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))
                        }
                      />
                      <span className="task-title">{t.title}</span>
                      <span className={t.overdue && !t.done ? 'due overdue' : 'due'}>{t.due}</span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {mode === 'voice' && (
            <div className="voice">
              {voicePhase === 'listening' && (
                <>
                  <div className="voice-head">
                    <span className="pulse" />
                    <LevelBars />
                    <strong>Listening</strong>
                    <span className="muted">0:{String(voiceSeconds).padStart(2, '0')}</span>
                    <span className="hint">🌐🌐 done · esc cancel</span>
                  </div>
                  <p className={wordCount ? 'live' : 'live empty'}>
                    {wordCount ? SPOKEN.slice(0, wordCount).join(' ') : 'Talk in Indonesian or English…'}
                  </p>
                </>
              )}
              {voicePhase === 'finishing' && (
                <div className="voice-row">
                  <span className="spinner" />
                  <div>
                    <strong>Finishing…</strong>
                    <span className="muted">Whisper is writing the final text on this Mac</span>
                  </div>
                </div>
              )}
              {voicePhase === 'sent' && (
                <div className="voice-row">
                  <CheckIcon />
                  <div>
                    <strong>Sent</strong>
                    <span className="sent-text">{CLEAN}</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="stage-actions">
        <button className="stage-button" onClick={playVoice} disabled={mode === 'voice'}>
          <MicIcon /> {mode === 'voice' ? 'Playing…' : 'Replay voice typing'}
        </button>
        {mode === 'closed' && <span className="stage-hint">Click the notch to open it</span>}
      </div>
    </div>
  )
}

function TabButton({
  id,
  tab,
  setTab,
  label,
  dot,
  children,
}: {
  id: Tab
  tab: Tab
  setTab: (t: Tab) => void
  label: string
  dot?: 'green' | 'red'
  children: ReactNode
}) {
  const selected = tab === id
  return (
    <button
      role="tab"
      aria-selected={selected}
      aria-label={label}
      className="tab"
      onClick={() => setTab(id)}
    >
      {children}
      {dot && !selected && <span className={`tab-dot ${dot}`} />}
    </button>
  )
}

function UsageColumn(props: {
  logo: ReactNode
  name: string
  plan: string
  label: string
  value: number
  reset: string
}) {
  return (
    <div className="usage-col">
      <div className="usage-name">
        {props.logo}
        <strong>{props.name}</strong>
        <span className="plan">{props.plan}</span>
      </div>
      <span className="muted">{props.label}</span>
      <span className="usage-value">
        {props.value}
        <small>%</small>
      </span>
      <span className="muted small">{props.reset}</span>
    </div>
  )
}

function WaveBars({ playing }: { playing: boolean }) {
  return (
    <span className="wave" data-playing={playing} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <i key={i} style={{ animationDelay: `${i * 0.13}s` }} />
      ))}
    </span>
  )
}

function LevelBars() {
  return (
    <span className="levels" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => (
        <i key={i} style={{ animationDelay: `${i * 0.09}s` }} />
      ))}
    </span>
  )
}

// Brim's pixel Claude mascot: a 16 x 10 grid, eyes cut out.
function ClaudeMascot() {
  return (
    <svg width="32" height="20" viewBox="0 0 16 10" shapeRendering="crispEdges" aria-hidden="true">
      <g fill="#CB7B5D">
        <rect x="2" y="0" width="12" height="8" />
        <rect x="0" y="4" width="2" height="2" />
        <rect x="14" y="4" width="2" height="2" />
        <rect x="3" y="8" width="1" height="2" />
        <rect x="5" y="8" width="1" height="2" />
        <rect x="10" y="8" width="1" height="2" />
        <rect x="12" y="8" width="1" height="2" />
      </g>
      <rect x="4" y="2" width="1" height="2" fill="#000" />
      <rect x="11" y="2" width="1" height="2" fill="#000" />
    </svg>
  )
}

function GrokMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill="#fff" />
      <rect x="9" y="5" width="2.4" height="5" rx="1" fill="#000" transform="rotate(-35 10 7.5)" />
      <rect x="12.6" y="5" width="2.4" height="5" rx="1" fill="#000" transform="rotate(-35 13.8 7.5)" />
    </svg>
  )
}

function GaugeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="8" cy="8" r="6.2" />
      <path d="M8 8l2.6-2.6" strokeLinecap="round" />
    </svg>
  )
}

function NoteIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M6 2.5l7-1.5v9.2a2.3 2.3 0 1 1-1.6-2.2V4.2L7.6 5v7.2a2.3 2.3 0 1 1-1.6-2.2z" />
    </svg>
  )
}

function ListIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="3" cy="4.5" r="1.6" />
      <circle cx="3" cy="11.5" r="1.6" />
      <path d="M7 4.5h7M7 11.5h7" strokeLinecap="round" />
    </svg>
  )
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4 2.5v11l9-5.5z" />
    </svg>
  )
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
      <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="check-icon" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill="#34c759" />
      <path d="M5.8 10.3l2.7 2.7 5.7-5.8" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function MicIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="5.5" y="1.5" width="5" height="8.5" rx="2.5" />
      <path d="M3 7.5a5 5 0 0 0 10 0M8 12.5v2" strokeLinecap="round" />
    </svg>
  )
}
