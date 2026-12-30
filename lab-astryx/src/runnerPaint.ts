// Dawn ridge of Mount Lawu, painted into small canvases.
// 16 colors. No gradients on the runner. The sky is a short Bayer dither
// between flat bands, which is the pixel-art version of a dawn gradient.

import { IDLE_FRAMES, RUN_FRAMES } from './runnerSprites.ts'

export const VIEW_W = 320
export const VIEW_H = 120
export const TRAIL_Y = 100

const RGB: Record<string, [number, number, number]> = {
  '#': [0x16, 0x12, 0x0e],
  s: [0xe8, 0xa8, 0x78],
  n: [0x24, 0x30, 0x44],
  v: [0xe0, 0x50, 0x30],
  w: [0xf4, 0xf0, 0xe6],
  p: [0x1e, 0x34, 0x28],
  l: [0x3e, 0x62, 0x48],
  t: [0x7a, 0x56, 0x40],
  d: [0x4a, 0x34, 0x28],
  r: [0xb4, 0xa4, 0x94],
  m: [0x46, 0x3c, 0x52],
  a: [0x1a, 0x20, 0x38],
  b: [0x5c, 0x4e, 0x68],
  c: [0xe8, 0xb0, 0x90],
  e: [0xf6, 0xe4, 0xcc],
  f: [0xdd, 0xd6, 0xcc],
}

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

const SKY_STOPS: readonly (readonly [number, string])[] = [
  [0, 'a'],
  [10, 'a'],
  [32, 'b'],
  [52, 'c'],
  [74, 'e'],
]

type SetPixel = (x: number, y: number, ch: string) => void

function skyColor(x: number, y: number) {
  let c0 = SKY_STOPS[0][1]
  let y0 = SKY_STOPS[0][0]
  for (let i = 1; i < SKY_STOPS.length; i++) {
    const y1 = SKY_STOPS[i][0]
    const c1 = SKY_STOPS[i][1]
    if (y <= y1) {
      if (c0 === c1) return c0
      const t = (y - y0) / (y1 - y0)
      const thresh = (BAYER[y & 3][x & 3] + 0.5) / 16
      return t >= thresh ? c1 : c0
    }
    c0 = c1
    y0 = y1
  }
  return c0
}

function ridge(keys: readonly number[], width: number, step: number) {
  const nseg = keys.length - 1
  const raw: number[] = []
  for (let x = 0; x < width; x++) {
    const t = (x / width) * nseg
    const i = Math.min(Math.floor(t), nseg - 1)
    const f = t - i
    raw.push(keys[i] * (1 - f) + keys[i + 1] * f)
  }
  const heights = raw.map((_, x) => Math.round(raw[Math.floor(x / step) * step]))
  const seam = heights[0]
  for (let x = width - step; x < width; x++) heights[x] = seam
  return heights
}

function fillRidge(set: SetPixel, heights: readonly number[], baseline: number, ch: string, fillTo: number) {
  for (let x = 0; x < heights.length; x++) {
    for (let y = baseline - heights[x]; y < fillTo; y++) set(x, y, ch)
  }
}

function paintPine(set: SetPixel, ox: number, baseY: number, height: number) {
  const w = Math.max(7, height - 2)
  const mid = Math.floor(w / 2)
  const crown = height - 3
  const top = baseY - height
  for (let i = 0; i < crown; i++) {
    const half = Math.max(0, Math.floor((i * mid) / Math.max(1, crown - 1)))
    for (let x = mid - half; x < Math.min(w, mid + half + 1); x++) {
      set(ox + x, top + i, x > mid ? 'l' : 'p')
    }
    set(ox + (mid - half), top + i, 'p')
  }
  for (let y = crown; y < height; y++) {
    for (let x = mid; x < mid + 2 && x < w; x++) set(ox + x, top + y, 'p')
  }
}

function disc(set: SetPixel, cx: number, cy: number, r: number, ch: string) {
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(x, y, ch)
    }
  }
}

function paintBlob(set: SetPixel, ox: number, oy: number, rows: readonly string[], wrap: number) {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== 'f') continue
      const xx = (ox + x) % wrap
      set(xx < 0 ? xx + wrap : xx, oy + y, 'f')
    }
  })
}

function makeCanvas(w: number, h: number, paint: (set: SetPixel) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not paint the runner scene')
  const img = ctx.createImageData(w, h)
  const set: SetPixel = (x, y, ch) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return
    const rgb = RGB[ch]
    if (!rgb) return
    const i = (y * w + x) * 4
    img.data[i] = rgb[0]
    img.data[i + 1] = rgb[1]
    img.data[i + 2] = rgb[2]
    img.data[i + 3] = 255
  }
  paint(set)
  ctx.putImageData(img, 0, 0)
  return canvas
}

function spriteCanvas(rows: readonly string[]) {
  return makeCanvas(rows[0].length, rows.length, (set) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] !== '.') set(x, y, row[x])
      }
    })
  })
}

export interface RunnerLayers {
  sky: HTMLCanvasElement
  far: HTMLCanvasElement
  near: HTMLCanvasElement
  mist: HTMLCanvasElement
  pines: HTMLCanvasElement
  ground: HTMLCanvasElement
  low: HTMLCanvasElement
  view: HTMLCanvasElement
  viewCtx: CanvasRenderingContext2D
  run: HTMLCanvasElement[]
  idle: HTMLCanvasElement[]
}

const FAR_KEYS = [8, 10, 14, 18, 16, 12, 14, 20, 16, 12, 9, 8]
const NEAR_KEYS = [14, 18, 26, 36, 46, 50, 48, 40, 30, 22, 32, 26, 18, 14]
const TREES: readonly (readonly [number, number])[] = [
  [6, 15],
  [36, 22],
  [78, 12],
  [118, 18],
  [168, 26],
  [214, 14],
  [250, 21],
  [292, 16],
]
const MIST_BLOBS: readonly { x: number; y: number; rows: readonly string[] }[] = [
  { x: 0, y: 64, rows: ['ff.fff.ff', '.fff..f.'] },
  { x: 28, y: 72, rows: ['fff.ff', '.ff.fff'] },
  { x: 58, y: 66, rows: ['f.ffff.fff', 'fff..ff'] },
  { x: 96, y: 74, rows: ['ff.fff.f.', '.fff.'] },
  { x: 124, y: 68, rows: ['.fff.ffff', 'ff.fff.'] },
  { x: 150, y: 76, rows: ['fff.ff.f'] },
]
const LOW_BLOBS: readonly { x: number; y: number; rows: readonly string[] }[] = [
  { x: 8, y: 96, rows: ['ff.ff.fff'] },
  { x: 46, y: 98, rows: ['fff.ff'] },
  { x: 88, y: 95, rows: ['f.fff.ff.f'] },
  { x: 130, y: 97, rows: ['ff.fff'] },
]

export function buildLayers(): RunnerLayers {
  const sky = makeCanvas(VIEW_W, VIEW_H, (set) => {
    for (let y = 0; y < VIEW_H; y++) {
      for (let x = 0; x < VIEW_W; x++) set(x, y, skyColor(x, y))
    }
    disc(set, 268, 50, 4, 'w')
  })

  const far = makeCanvas(VIEW_W, VIEW_H, (set) => {
    fillRidge(set, ridge(FAR_KEYS, VIEW_W, 6), 86, 'b', 104)
  })
  const near = makeCanvas(VIEW_W, VIEW_H, (set) => {
    fillRidge(set, ridge(NEAR_KEYS, VIEW_W, 4), 96, 'm', 104)
  })
  const mist = makeCanvas(160, VIEW_H, (set) => {
    for (const blob of MIST_BLOBS) paintBlob(set, blob.x, blob.y, blob.rows, 160)
  })
  const pines = makeCanvas(VIEW_W, VIEW_H, (set) => {
    for (const [x, height] of TREES) paintPine(set, x, 104, height)
  })

  const ground = makeCanvas(160, 24, (set) => {
    const profile = [0, 0, 1, 0, 0, 2, 1, 0, 3, 2, 1, 0, 0, 1, 2, 0]
    const surface = 3
    for (let x = 0; x < 160; x++) {
      const top = surface - profile[x % 16]
      set(x, top, 'd')
      for (let y = top + 1; y < 24; y++) {
        const speck =
          (x % 16 === 7 && y === top + 5) || (x % 20 === 3 && y === top + 10)
        set(x, y, speck ? 'd' : 't')
      }
    }
    const rock = ['..rrr..', '.rrrrr.', 'rrrrrrr', '.ddddd.']
    for (const rx of [16, 64, 112]) {
      const top = surface - profile[rx % 16]
      rock.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          if (row[x] !== '.') set(rx + x, top - 3 + y, row[x])
        }
      })
    }
  })

  const low = makeCanvas(160, VIEW_H, (set) => {
    for (const blob of LOW_BLOBS) paintBlob(set, blob.x, blob.y, blob.rows, 160)
  })

  const view = document.createElement('canvas')
  view.width = VIEW_W
  view.height = VIEW_H
  const viewCtx = view.getContext('2d')
  if (!viewCtx) throw new Error('Could not paint the runner scene')

  return {
    sky,
    far,
    near,
    mist,
    pines,
    ground,
    low,
    view,
    viewCtx,
    run: RUN_FRAMES.map(spriteCanvas),
    idle: IDLE_FRAMES.map(spriteCanvas),
  }
}

export function blit(
  ctx: CanvasRenderingContext2D,
  tile: HTMLCanvasElement,
  scroll: number,
  y = 0,
) {
  const tw = tile.width
  const offset = Math.floor(scroll) % tw
  for (let x = -offset; x < VIEW_W; x += tw) ctx.drawImage(tile, x, y)
}
