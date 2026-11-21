// A tiny live moment that plays when you hover a Lab row on the homepage.
// Each one hints at what the product does, without needing an image.
import { useEffect, useRef, useState } from 'react'
import './LabMoment.css'

const TOMAT_START = 25 * 60

export default function LabMoment({ id }: { id: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [active, setActive] = useState(false)
  const [left, setLeft] = useState(TOMAT_START)

  // Listen to the whole row, so hovering anywhere on it starts the moment.
  useEffect(() => {
    const row = ref.current?.closest('.project-card-row')
    if (!row) return
    const on = () => setActive(true)
    const off = () => setActive(false)
    row.addEventListener('mouseenter', on)
    row.addEventListener('mouseleave', off)
    row.addEventListener('focus', on)
    row.addEventListener('blur', off)
    return () => {
      row.removeEventListener('mouseenter', on)
      row.removeEventListener('mouseleave', off)
      row.removeEventListener('focus', on)
      row.removeEventListener('blur', off)
    }
  }, [])

  // Tomat counts down while hovered, and resets when you leave.
  useEffect(() => {
    if (id !== 'lab-tomat') return
    if (!active) {
      setLeft(TOMAT_START)
      return
    }
    setLeft(TOMAT_START - 1)
    const t = window.setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(t)
  }, [active, id])

  let content = null
  if (id === 'lab-brim') {
    content = (
      <span className="moment-island">
        <span className="moment-art" />
        <span className="moment-bars">
          <i />
          <i />
          <i />
        </span>
      </span>
    )
  } else if (id === 'lab-tomat') {
    content = (
      <span className="moment-timer">
        <span className="moment-tomato" />
        {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
      </span>
    )
  } else if (id === 'lab-mdtoppt') {
    content = (
      <span className="moment-md">
        <span className="moment-md-text"># Title</span>
        <span className="moment-slide">
          <b />
          <i />
          <i />
        </span>
      </span>
    )
  }

  if (!content) return null
  return (
    <span ref={ref} className={active ? 'lab-moment is-active' : 'lab-moment'} aria-hidden="true">
      {content}
    </span>
  )
}
