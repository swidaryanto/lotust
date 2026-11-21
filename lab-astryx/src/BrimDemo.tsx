// A live, clickable copy of Brim for the lab page, in island style.
// Layout, sizes, colours and timing follow Brim's SwiftUI code: the menu bar
// pill, PanelTabs, QuotaPanel, TasksView and VoiceIslandView.
// All data here is made up for the demo.
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import './BrimDemo.css'

type Mode = 'closed' | 'panel' | 'voice'
type Tab = 'usage' | 'music' | 'tasks'
type TaskSection = 'today' | 'overdue' | 'new'
type VoicePhase = 'listening' | 'finishing' | 'sent'

interface Task {
  id: number
  title: string
  due?: string
  overdue?: boolean
  reminder?: boolean
}

const LYRICS = [
  'Lampu kota pelan-pelan padam',
  'kita masih di jalan pulang',
  'radio memutar lagu lama',
  'yang dulu kita hafal bersama',
]

// What the user "says" (with a filler and a repeated word), then the
// clean text Brim types. Ending with "kirim" also presses Enter.
const SPOKEN = 'eh oke nanti nanti aku kirim file desainnya jam empat ya kirim'.split(' ')
const CLEAN = 'Oke, nanti aku kirim file desainnya jam empat ya.'

const INITIAL_TASKS: Task[] = [
  { id: 1, title: 'Standup', due: '09.15', reminder: true },
  { id: 2, title: 'Review Odoo form spec', due: '13.00' },
  { id: 3, title: 'Share lab link with the team' },
  { id: 4, title: 'Pay electricity bill', due: 'Yesterday', overdue: true, reminder: true },
]

const CLAUDE_LEFT = 67

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

// "Call the bank 14.30" -> title "Call the bank", due "14.30"
function parseTask(text: string): { title: string; due?: string } {
  const match = text.match(/^(.*?)\s+(\d{1,2}[.:]\d{2})$/)
  if (!match) return { title: text.trim() }
  return { title: match[1].trim(), due: match[2].replace(':', '.') }
}

export default function BrimDemo() {
  const [mode, setMode] = useState<Mode>(() => (prefersReducedMotion() ? 'panel' : 'closed'))
  const [tab, setTab] = useState<Tab>('usage')
  const [section, setSection] = useState<TaskSection>('today')
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [ticked, setTicked] = useState<number[]>([])
  const [draft, setDraft] = useState('')
  const [added, setAdded] = useState<string | null>(null)
  const [lyric, setLyric] = useState(0)
  const [progress, setProgress] = useState(38)
  const [playing, setPlaying] = useState(true)
  const [voicePhase, setVoicePhase] = useState<VoicePhase>('listening')
  const [wordCount, setWordCount] = useState(0)
  const [voiceSeconds, setVoiceSeconds] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)

  const stageRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])

  // Open the panel by itself the first time the demo scrolls into view.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || prefersReducedMotion()) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          timers.current.push(window.setTimeout(() => setMode((m) => (m === 'closed' ? 'panel' : m)), 700))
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

  useEffect(() => {
    if (mode === 'panel' && tab === 'tasks' && section === 'new') inputRef.current?.focus({ preventScroll: true })
  }, [mode, tab, section])

  const later = (ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id))
    timers.current = []
  }

  const togglePanel = () => {
    if (mode === 'voice') clearTimers()
    setMode((m) => (m === 'panel' ? 'closed' : 'panel'))
  }

  const playVoice = () => {
    clearTimers()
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
    later(stopAt + 3600, () => setMode('closed'))
  }

  const complete = (id: number) => {
    setTicked((t) => [...t, id])
    // Let the tick show for a moment before the row goes, as in Brim.
    later(250, () => {
      setTasks((all) => all.filter((t) => t.id !== id))
      setTicked((t) => t.filter((x) => x !== id))
    })
  }

  const addTask = (e: FormEvent) => {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    const { title, due } = parseTask(text)
    setTasks((all) => [...all, { id: Date.now(), title, due, reminder: true }])
    setDraft('')
    setAdded(text)
  }

  const pickSection = (next: TaskSection) => {
    setSection(next)
    setAdded(null)
  }

  const todayTasks = tasks.filter((t) => !t.overdue)
  const overdueTasks = tasks.filter((t) => t.overdue)
  const open = mode !== 'closed'
  const islandHeight = open ? contentHeight + 30 : 34

  return (
    <div
      className="brim-stage"
      ref={stageRef}
      onClick={(e) => {
        // Clicking the wallpaper closes the panel, like clicking away on a Mac.
        if (e.target === e.currentTarget && mode === 'panel') setMode('closed')
      }}
    >
      <div className="menubar">
        <span className="menubar-left" aria-hidden="true">
          <b>Finder</b> File Edit View Go
        </span>
        <span className="menubar-right">
          <button
            className="menu-pill"
            onClick={togglePanel}
            aria-label={`Brim: Claude ${CLAUDE_LEFT}% left. ${mode === 'panel' ? 'Close' : 'Open'} panel`}
            aria-expanded={mode === 'panel'}
          >
            <MenuPill value={CLAUDE_LEFT} />
          </button>
          <span aria-hidden="true">Sat 21 Nov 10.03</span>
        </span>
      </div>

      <div className={`island island-${mode}`} style={{ height: islandHeight }} role="group" aria-label="Brim demo">
        {mode === 'closed' && (
          <button
            className="island-closed"
            onClick={() => {
              setTab('music')
              setMode('panel')
            }}
            aria-label="Open Now Playing"
          >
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
                <TabButton id="tasks" tab={tab} setTab={setTab} label="Tasks" dot={overdueTasks.length ? 'red' : undefined}>
                  <ListIcon />
                </TabButton>
              </div>

              {tab === 'usage' && (
                <div className="usage">
                  <UsageColumn
                    logo={<ClaudeMascot />}
                    name="Claude"
                    plan="Team"
                    label="5 hours remaining"
                    value={CLAUDE_LEFT}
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
                    <button className="play" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}>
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
                <div className="tasks">
                  <div className="segments">
                    <Segment selected={section === 'today'} onClick={() => pickSection('today')}>
                      Today <Count n={todayTasks.length} selected={section === 'today'} />
                    </Segment>
                    <Segment selected={section === 'overdue'} onClick={() => pickSection('overdue')}>
                      Overdue <Count n={overdueTasks.length} selected={section === 'overdue'} alert />
                    </Segment>
                    <Segment selected={section === 'new'} onClick={() => pickSection('new')}>
                      <PlusIcon /> New
                    </Segment>
                  </div>

                  {section === 'new' ? (
                    <form className="new-task" onSubmit={addTask}>
                      <div className="new-row">
                        <input
                          ref={inputRef}
                          value={draft}
                          onChange={(e) => {
                            setDraft(e.target.value)
                            setAdded(null)
                          }}
                          placeholder="e.g. Call the bank 14.30"
                          aria-label="New reminder"
                          maxLength={60}
                        />
                        <button className="add" type="submit" disabled={!draft.trim()}>
                          Add
                        </button>
                      </div>
                      <p className={added ? 'helper added' : 'helper'}>
                        {added ? `Added “${added}”` : 'Add a time like 14.30 for an alert.'}
                      </p>
                    </form>
                  ) : (
                    <TaskRows
                      tasks={section === 'today' ? todayTasks : overdueTasks}
                      ticked={ticked}
                      onComplete={complete}
                      empty={section === 'today' ? 'All done for today' : 'Nothing overdue'}
                    />
                  )}
                </div>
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

      <div className="stage-foot">
        <span className="stage-hint">Click the Brim pill in the menu bar</span>
        <button className="globe-key" onClick={playVoice} disabled={mode === 'voice'}>
          <kbd>🌐</kbd>
          <kbd>🌐</kbd>
          <span>{mode === 'voice' ? 'Listening…' : 'Try voice typing'}</span>
        </button>
      </div>
    </div>
  )
}

function TaskRows({
  tasks,
  ticked,
  onComplete,
  empty,
}: {
  tasks: Task[]
  ticked: number[]
  onComplete: (id: number) => void
  empty: string
}) {
  if (!tasks.length) {
    return (
      <p className="tasks-empty">
        <CheckIcon small /> {empty}
      </p>
    )
  }
  return (
    <ul className="task-list">
      {tasks.slice(0, 4).map((t) => {
        const done = ticked.includes(t.id)
        return (
          <li key={t.id} data-done={done}>
            <button
              className={t.overdue ? 'check overdue' : 'check'}
              aria-label={`Complete ${t.title}`}
              onClick={() => onComplete(t.id)}
              disabled={done}
            />
            <span className="task-title">{t.title}</span>
            {t.reminder && <BellIcon />}
            {t.due && <span className={t.overdue ? 'due overdue' : 'due'}>{t.due}</span>}
          </li>
        )
      })}
    </ul>
  )
}

function Segment({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button className="segment" aria-pressed={selected} onClick={onClick}>
      {children}
    </button>
  )
}

function Count({ n, selected, alert }: { n: number; selected: boolean; alert?: boolean }) {
  if (!n) return null
  return <span className={alert && !selected ? 'count alert' : 'count'}>{n}</span>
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
    <button role="tab" aria-selected={selected} aria-label={label} title={label} className="tab" onClick={() => setTab(id)}>
      {children}
      {dot && !selected && <span className={`tab-dot ${dot}`} />}
    </button>
  )
}

function UsageColumn(props: { logo: ReactNode; name: string; plan: string; label: string; value: number; reset: string }) {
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

// Menu bar pill, shaped like the macOS microphone indicator. The outline
// fills with the % left; the Claude logo sits left of the number.
function MenuPill({ value }: { value: number }) {
  return (
    <span className="pill-shape">
      <svg className="pill-ring" viewBox="0 0 46 18" aria-hidden="true">
        <rect x="0.75" y="0.75" width="44.5" height="16.5" rx="8.25" pathLength={100} className="pill-track" />
        <rect
          x="0.75"
          y="0.75"
          width="44.5"
          height="16.5"
          rx="8.25"
          pathLength={100}
          className="pill-fill"
          strokeDasharray={`${value} 100`}
        />
      </svg>
      <svg className="pill-logo" width="12" height="8" viewBox="0 0 16 10" aria-hidden="true">
        <ClaudeShapes />
      </svg>
      <span className="pill-number">{value}</span>
    </span>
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
function ClaudeShapes() {
  return (
    <>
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
    </>
  )
}

function ClaudeMascot() {
  return (
    <svg width="32" height="20" viewBox="0 0 16 10" shapeRendering="crispEdges" aria-hidden="true">
      <ClaudeShapes />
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

function PlusIcon() {
  return (
    <svg width="9" height="9" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M5 1v8M1 5h8" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg className="bell" width="10" height="10" viewBox="0 0 16 16" fill="currentColor" aria-label="From Reminders">
      <path d="M8 1.5a4.5 4.5 0 0 0-4.5 4.5v3L2 11.5h12L12.5 9V6A4.5 4.5 0 0 0 8 1.5zM6.2 13a1.8 1.8 0 0 0 3.6 0z" />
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

function CheckIcon({ small }: { small?: boolean }) {
  const size = small ? 14 : 18
  return (
    <svg className="check-icon" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="10" fill="#34c759" />
      <path d="M5.8 10.3l2.7 2.7 5.7-5.8" stroke="#000" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
