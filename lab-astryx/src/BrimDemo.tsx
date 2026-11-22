// A live, clickable copy of Brim for the lab page, in island style, the way
// it looks on the Mac today. Sizes, colours and timing follow Brim's SwiftUI
// code: CompactNowPlayingView (resting pill + hover player), QuotaPanel,
// PanelTabs, MusicPlayerView, TasksView and VoiceIslandView.
// All data here is made up for the demo.
import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { demoPlayed } from './analytics.ts'
import './BrimDemo.css'

type Mode = 'rest' | 'hover' | 'panel' | 'voice'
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

const SONG = { title: 'Jalan Pulang', artist: 'Demo Band', duration: 211 }

// Synced lyrics: [seconds into the loop, line]. Empty = between lines, when
// the pill shows the art and title instead, as in Brim.
const LYRICS: [number, string][] = [
  [0, ''],
  [3, 'Lampu kota pelan-pelan padam'],
  [7, 'kita masih di jalan pulang'],
  [11, 'radio memutar lagu lama'],
  [15, 'yang dulu kita hafal bersama'],
  [19, ''],
]
const LYRIC_LOOP = 22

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

// Brim's sizes (points): island pill 32 tall, 6 from the top; resting
// lyric pill 247 to 420 wide; hover player 380; panel 440.
const PILL_H = 32
const PILL_MIN = 247
const PILL_MAX = 420
const PILL_CHROME = 16 + 8 + 18 + 16
const HOVER_W = 380
const PANEL_W = 440

function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

let measureCtx: CanvasRenderingContext2D | null = null
function textWidth(text: string) {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d')
  if (!measureCtx) return text.length * 6
  measureCtx.font = '400 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif'
  return Math.ceil(measureCtx.measureText(text).width) + 2
}

function timeText(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

// "Call the bank 14.30" -> title "Call the bank", due "14.30"
function parseTask(text: string): { title: string; due?: string } {
  const match = text.match(/^(.*?)\s+(\d{1,2}[.:]\d{2})$/)
  if (!match) return { title: text.trim() }
  return { title: match[1].trim(), due: match[2].replace(':', '.') }
}

export default function BrimDemo() {
  const [mode, setMode] = useState<Mode>(() => (prefersReducedMotion() ? 'panel' : 'rest'))
  const [tab, setTab] = useState<Tab>('usage')
  const [section, setSection] = useState<TaskSection>('today')
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [ticked, setTicked] = useState<number[]>([])
  const [draft, setDraft] = useState('')
  const [added, setAdded] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(64)
  const [playing, setPlaying] = useState(true)
  const [syncing, setSyncing] = useState(false)
  const [voicePhase, setVoicePhase] = useState<VoicePhase>('listening')
  const [wordCount, setWordCount] = useState(0)
  const [voiceSeconds, setVoiceSeconds] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)
  const [stageWidth, setStageWidth] = useState(PANEL_W + 40)

  const stageRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])

  // The song plays on: one tick per second.
  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setElapsed((e) => (e + 1 >= SONG.duration ? 0 : e + 1)), 1000)
    return () => window.clearInterval(id)
  }, [playing])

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

  useLayoutEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => setStageWidth(el.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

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

  const openPanel = (next?: Tab) => {
    clearTimers()
    if (next) setTab(next)
    setMode('panel')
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
    later(stopAt + 3600, () => setMode('rest'))
  }

  const refresh = () => {
    setSyncing(true)
    later(1000, () => setSyncing(false))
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

  // Current lyric line, from the song's position.
  const loopAt = elapsed % LYRIC_LOOP
  let lyricIndex = 0
  LYRICS.forEach(([t], i) => {
    if (loopAt >= t) lyricIndex = i
  })
  const lyric = LYRICS[lyricIndex][1]

  const todayTasks = tasks.filter((t) => !t.overdue)
  const overdueTasks = tasks.filter((t) => t.overdue)
  const room = stageWidth - 24
  const restWidth = Math.min(room, lyric ? Math.min(PILL_MAX, Math.max(PILL_MIN, textWidth(lyric) + PILL_CHROME)) : PILL_MIN)
  const width =
    mode === 'rest' ? restWidth : Math.min(room, mode === 'hover' ? HOVER_W : PANEL_W)
  const height = mode === 'rest' ? PILL_H : Math.max(PILL_H, contentHeight)

  return (
    <div
      className="brim-stage"
      ref={stageRef}
      onPointerDownCapture={() => demoPlayed('brim')}
      onKeyDownCapture={() => demoPlayed('brim')}
      onClick={(e) => {
        // Clicking away closes the panel, as on the Mac.
        if (e.target === e.currentTarget && mode === 'panel') setMode('rest')
      }}
    >
      <div className="menubar" aria-hidden="true">
        <span className="menubar-left">
          <b>Finder</b> File Edit View Go
        </span>
        <span className="menubar-right">Sat 21 Nov 10.26</span>
      </div>

      <div
        className={`island is-${mode}`}
        style={{ width, height, borderRadius: Math.min(22, height / 2) }}
        role="group"
        aria-label="Brim demo"
        onMouseEnter={() => mode === 'rest' && setMode('hover')}
        onMouseLeave={() => mode === 'hover' && setMode('rest')}
      >
        {/* Resting pill: the lyric line, or art and title between lines */}
        <button
          className="compact"
          data-visible={mode === 'rest'}
          tabIndex={mode === 'rest' ? 0 : -1}
          onClick={() => openPanel()}
          aria-label="Open Brim"
        >
          <span className="compact-text" key={lyricIndex}>
            {lyric ? (
              lyric
            ) : (
              <>
                <span className="art art-small" />
                {SONG.title}
              </>
            )}
          </span>
          <WaveBars playing={playing} />
        </button>

        <div className="island-content" ref={contentRef} data-visible={mode !== 'rest'}>
          {mode === 'hover' && (
            <div className="hover-player">
              <div className="player-row">
                <button className="player-info" onClick={() => openPanel('music')} title="Open player">
                  <span className="art art-40" />
                  <span className="player-meta">
                    <strong>{SONG.title}</strong>
                    <span>{SONG.artist}</span>
                  </span>
                </button>
                <Controls playing={playing} setPlaying={setPlaying} restart={() => setElapsed(0)} />
              </div>
              <div className="lyric-line">
                <span key={lyricIndex} className={lyric ? '' : 'empty'}>
                  {lyric || '♪'}
                </span>
              </div>
              <Seek elapsed={elapsed} />
            </div>
          )}

          {mode === 'panel' && (
            <div className="panel">
              <div className="panel-head">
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
                <div className="panel-controls">
                  {tab === 'usage' && (
                    <>
                      <button className="icon-btn" onClick={refresh} aria-label="Refresh usage" title="Refresh usage">
                        <RefreshIcon spinning={syncing} />
                      </button>
                      <span className="details-pill" title="Not part of the demo">
                        Details <ChevronIcon />
                      </span>
                    </>
                  )}
                  <span className="icon-btn gear" title="Not part of the demo">
                    <GearIcon />
                  </span>
                </div>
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
                  <div className="player-row">
                    <span className="player-info static">
                      <span className="art art-44" />
                      <span className="player-meta">
                        <strong>{SONG.title}</strong>
                        <span>{SONG.artist}</span>
                      </span>
                    </span>
                    <Controls playing={playing} setPlaying={setPlaying} restart={() => setElapsed(0)} />
                  </div>
                  <Seek elapsed={elapsed} />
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
            </div>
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
        <span className="stage-hint">Hover the island for the player, click it to open Brim</span>
        <button className="globe-key" onClick={playVoice} disabled={mode === 'voice'}>
          <kbd>🌐</kbd>
          <kbd>🌐</kbd>
          <span>{mode === 'voice' ? 'Listening…' : 'Try voice typing'}</span>
        </button>
      </div>
    </div>
  )
}

function Controls({
  playing,
  setPlaying,
  restart,
}: {
  playing: boolean
  setPlaying: (fn: (p: boolean) => boolean) => void
  restart: () => void
}) {
  return (
    <span className="controls">
      <button className="ctrl" onClick={restart} aria-label="Previous">
        <BackIcon />
      </button>
      <button className="ctrl big" onClick={() => setPlaying((p) => !p)} aria-label={playing ? 'Pause' : 'Play'}>
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
      <button className="ctrl" onClick={restart} aria-label="Next">
        <ForwardIcon />
      </button>
    </span>
  )
}

function Seek({ elapsed }: { elapsed: number }) {
  return (
    <div className="seek-row">
      <span className="t-left">{timeText(elapsed)}</span>
      <span className="seek">
        <span style={{ width: `${(elapsed / SONG.duration) * 100}%` }} />
      </span>
      <span className="t-right">-{timeText(SONG.duration - elapsed)}</span>
    </div>
  )
}

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg className={spinning ? 'spin' : ''} width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 7a5.5 5.5 0 0 1 9.6-3.2M13.5 9a5.5 5.5 0 0 1-9.6 3.2" />
      <path d="M12.5 1.5v2.8H9.7M3.5 14.5v-2.8h2.8" />
    </svg>
  )
}

function ChevronIcon() {
  return (
    <svg width="8" height="8" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3.5l3 3 3-3" />
    </svg>
  )
}

function GearIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="8" cy="8" r="2.2" />
      <path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4" strokeLinecap="round" />
    </svg>
  )
}

function BackIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 3.5v9L2 8zM14.5 3.5v9l-6-4.5z" />
    </svg>
  )
}

function ForwardIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M1.5 3.5v9l6-4.5zM8 3.5v9l6-4.5z" />
    </svg>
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
