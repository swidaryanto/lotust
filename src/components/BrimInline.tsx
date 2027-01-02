// A tiny Brim island that lives inside the intro sentence. Hover (or tap) it
// and it grows into Brim's hover player, the way it does on the Mac.
// Song and lyrics are made up for the demo.
import { useEffect, useRef, useState } from 'react'
import { track } from '../analytics'
import './BrimInline.css'

const BRIM_URL = 'https://lab.widaryanto.com/brim/'
const SONG = { title: 'Jalan Pulang', artist: 'Demo Band', duration: 211 }
const LYRICS: [number, string][] = [
  [0, ''],
  [3, 'Lampu kota pelan-pelan padam'],
  [7, 'kita masih di jalan pulang'],
  [11, 'radio memutar lagu lama'],
  [15, 'yang dulu kita hafal bersama'],
  [19, ''],
]
const LYRIC_LOOP = 22

function timeText(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

export default function BrimInline() {
  const [open, setOpen] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [elapsed, setElapsed] = useState(48)
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setElapsed((e) => (e + 1) % SONG.duration), 1000)
    return () => window.clearInterval(id)
  }, [playing])

  // Tap outside closes it on phones.
  useEffect(() => {
    if (!open) return
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [open])

  const t = elapsed % LYRIC_LOOP
  let lyric = ''
  LYRICS.forEach(([at, line]) => {
    if (t >= at) lyric = line
  })

  return (
    <span
      ref={ref}
      className={open ? 'brim-inline is-open' : 'brim-inline'}
      onPointerEnter={(event) => { if (event.pointerType === 'mouse') setOpen(true) }}
      onPointerLeave={(event) => { if (event.pointerType === 'mouse') setOpen(false) }}
    >
      <button
        type="button"
        className="brim-pill"
        aria-expanded={open}
        aria-label="Brim, a Mac app I built. Show player"
        onClick={() => { if (!open) track('demo_played', { demo: 'brim-inline' }); setOpen((o) => !o) }}
      >
        <span className="brim-art brim-art-small" />
        Brim
        <span className={playing ? 'brim-bars is-playing' : 'brim-bars'} aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>

      <span className="brim-pop" role="group" aria-label="Brim player demo">
        <span className="brim-row">
          <span className="brim-art brim-art-40" />
          <span className="brim-meta">
            <strong>{SONG.title}</strong>
            <span>{SONG.artist}</span>
          </span>
          <button
            type="button"
            className="brim-play"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {playing ? (
              <svg viewBox="0 0 16 16" width="16" height="16"><rect x="3" y="2" width="3.5" height="12" rx="1" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" /></svg>
            ) : (
              <svg viewBox="0 0 16 16" width="16" height="16"><path d="M4 2.5v11l9.5-5.5z" /></svg>
            )}
          </button>
        </span>
        <span className="brim-lyric" key={lyric}>{lyric || '♪'}</span>
        <span className="brim-seek">
          <span className="brim-time">{timeText(elapsed)}</span>
          <span className="brim-track">
            <span style={{ width: `${(elapsed / SONG.duration) * 100}%` }} />
          </span>
          <span className="brim-time">{timeText(SONG.duration)}</span>
        </span>
        <a className="brim-more" href={BRIM_URL} target="_blank" rel="noopener">
          <span>Lives in your Mac&apos;s notch</span>
          <span>Learn more ↗</span>
        </a>
      </span>
    </span>
  )
}
