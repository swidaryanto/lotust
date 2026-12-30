import { useEffect, useRef } from 'react'
import { SOLE_ROW } from './runnerSprites.ts'
import { TRAIL_Y, VIEW_H, VIEW_W, blit, buildLayers } from './runnerPaint.ts'

const STEP_MS = 1000 / 60
const RUN_MS = 100
const IDLE_MS = 700
const HOP_MS = 350
const HOP_PX = 6
const RUN_X = 72

const SPEED = {
  far: 5,
  near: 11,
  mist: 14,
  pine: 22,
  low: 26,
  ground: 32,
} as const

function hopOffset(t: number) {
  if (t < 0 || t >= HOP_MS) return 0
  const half = HOP_MS / 2
  if (t < half) {
    const u = t / half
    return -HOP_PX * (1 - (1 - u) ** 3)
  }
  const u = (t - half) / half
  return -HOP_PX * (1 - u ** 3)
}

export default function RunnerScene() {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduceRef = useRef(false)
  const hopRef = useRef(-1)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    if (!stage || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncReduce = () => {
      reduceRef.current = mq.matches
      canvas.setAttribute('role', mq.matches ? 'img' : 'button')
      canvas.tabIndex = mq.matches ? -1 : 0
      canvas.setAttribute(
        'aria-label',
        mq.matches
          ? 'Pixel trail runner standing on Mount Lawu at dawn.'
          : 'Pixel trail runner on Mount Lawu at dawn. Click to hop.',
      )
    }
    syncReduce()

    const layers = buildLayers()
    let scale = 1
    const fit = () => {
      scale = Math.max(1, Math.floor(stage.clientWidth / VIEW_W))
      canvas.width = VIEW_W * scale
      canvas.height = VIEW_H * scale
      canvas.style.width = `${VIEW_W * scale}px`
      canvas.style.height = `${VIEW_H * scale}px`
    }
    fit()

    let visible = true
    let raf = 0
    let running = false
    let last = 0
    let acc = 0
    let runAcc = 0
    let idleAcc = 0
    let runFrame = 0
    let idleFrame = 0
    const scroll = { far: 12, near: 40, mist: 8, pine: 70, low: 20, ground: 90 }

    const shouldRun = () => visible && document.visibilityState === 'visible'

    const render = () => {
      const octx = layers.viewCtx
      octx.imageSmoothingEnabled = false
      octx.clearRect(0, 0, VIEW_W, VIEW_H)
      octx.drawImage(layers.sky, 0, 0)
      blit(octx, layers.far, scroll.far)
      blit(octx, layers.near, scroll.near)
      blit(octx, layers.mist, scroll.mist)
      blit(octx, layers.pines, scroll.pine)
      blit(octx, layers.ground, scroll.ground, TRAIL_Y - 3)
      blit(octx, layers.low, scroll.low)
      const reduce = reduceRef.current
      const sprite = reduce ? layers.idle[idleFrame & 1] : layers.run[runFrame]
      const hop = reduce ? 0 : Math.round(hopOffset(hopRef.current))
      octx.drawImage(sprite, RUN_X, TRAIL_Y - SOLE_ROW + hop)
      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(layers.view, 0, 0, VIEW_W * scale, VIEW_H * scale)
    }

    const update = (dt: number) => {
      if (reduceRef.current) {
        idleAcc += dt
        while (idleAcc >= IDLE_MS) {
          idleAcc -= IDLE_MS
          idleFrame ^= 1
        }
        return
      }
      runAcc += dt
      while (runAcc >= RUN_MS) {
        runAcc -= RUN_MS
        runFrame = (runFrame + 1) % layers.run.length
      }
      const sec = dt / 1000
      scroll.far += SPEED.far * sec
      scroll.near += SPEED.near * sec
      scroll.mist += SPEED.mist * sec
      scroll.pine += SPEED.pine * sec
      scroll.low += SPEED.low * sec
      scroll.ground += SPEED.ground * sec
      if (hopRef.current >= 0) {
        hopRef.current += dt
        if (hopRef.current >= HOP_MS) hopRef.current = -1
      }
    }

    const loop = (now: number) => {
      if (!running) return
      raf = requestAnimationFrame(loop)
      if (last === 0) last = now
      let dt = now - last
      last = now
      if (dt > 100) dt = 100
      acc += dt
      while (acc >= STEP_MS) {
        update(STEP_MS)
        acc -= STEP_MS
      }
      render()
    }

    const start = () => {
      if (running || !shouldRun()) return
      running = true
      last = 0
      acc = 0
      raf = requestAnimationFrame(loop)
    }
    const stop = () => {
      running = false
      cancelAnimationFrame(raf)
    }
    const onVis = () => {
      if (shouldRun()) start()
      else stop()
    }

    const ro = new ResizeObserver(fit)
    ro.observe(stage)
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (shouldRun()) start()
      else stop()
    })
    io.observe(canvas)
    mq.addEventListener('change', syncReduce)
    document.addEventListener('visibilitychange', onVis)
    render()
    start()

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      mq.removeEventListener('change', syncReduce)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  const hop = () => {
    if (reduceRef.current) return
    if (hopRef.current >= 0 && hopRef.current < HOP_MS) return
    hopRef.current = 0
  }

  return (
    <div className="runner-stage" ref={stageRef}>
      <canvas
        ref={canvasRef}
        className="runner-canvas"
        role="button"
        tabIndex={0}
        aria-label="Pixel trail runner on Mount Lawu at dawn. Click to hop."
        onClick={hop}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            hop()
          }
        }}
      />
    </div>
  )
}
