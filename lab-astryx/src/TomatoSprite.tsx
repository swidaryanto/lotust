import { useEffect, useRef } from 'react'
import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshLambertMaterial,
  NoToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  SRGBColorSpace,
  Scene,
  ShadowMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'

// A tomato mascot in a 16³ voxel grid: three reds, a green calyx, two eyes.
// Flat Lambert shading, one soft shadow. Idle bob and a slow turn; drag
// eases, then snaps back with ease-out in a quarter second.

const RED_HI = 0xe4634e
const RED_MID = 0xd04236
const RED_LO = 0xa32f2b
const LEAF = 0x3e8f42
const LEAF_DK = 0x2c6b34
const STEM = 0x4d7d38
const EYE = 0x1a120f
const EYE_HI = 0xf4efe6

const RX = 6.05
const RY = 5.2
const RZ = 6.05

const SNAP_S = 0.25
const PITCH_MIN = -0.55
const PITCH_MAX = 0.6
const DRAG_YAW = 0.011
const DRAG_PITCH = 0.008

const easeOut = (t: number) => 1 - (1 - t) ** 3
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

const inside = (x: number, y: number, z: number) => {
  const nx = x / RX
  const ny = (y - 0.2) / RY
  const nz = z / RZ
  return nx * nx + ny * ny + nz * nz <= 1
}

interface Cell {
  x: number
  y: number
  z: number
  color: number
}

function shade(x: number, y: number, z: number) {
  // Crown dimple under the stem, then three bands, then a lighter left side.
  if (y >= 4 && x * x + z * z <= 2.25) return RED_LO
  let tone = y >= 2 ? 0 : y <= -2 ? 2 : 1
  if (x <= -2 && y >= 0 && z <= 2 && tone > 0) tone -= 1
  if (x >= 3 && y <= 1 && tone < 2) tone += 1
  if (z >= 4 && y <= -1 && tone < 2) tone += 1
  if (tone <= 0) return RED_HI
  if (tone >= 2) return RED_LO
  return RED_MID
}

function buildTomato() {
  const body = new Map<string, Cell>()
  const put = (x: number, y: number, z: number, color: number) => {
    body.set(`${x},${y},${z}`, { x, y, z, color })
  }

  for (let y = -6; y <= 6; y++) {
    for (let x = -8; x <= 7; x++) {
      for (let z = -8; z <= 7; z++) {
        if (inside(x, y, z)) put(x, y, z, shade(x, y, z))
      }
    }
  }

  const leafAt = (x: number, y: number, z: number, color: number) => {
    if (inside(x, y, z)) return
    put(x, y, z, color)
  }

  // Five sepals. Tips droop one voxel so the cap is not a flat sticker.
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    for (let r = 1; r <= 4; r++) {
      const x = Math.round(Math.cos(a) * r)
      const z = Math.round(Math.sin(a) * r)
      const y = r >= 4 ? 5 : 6
      leafAt(x, y, z, r >= 3 ? LEAF_DK : LEAF)
      if (r === 2 || r === 3) leafAt(x, y - 1, z, LEAF_DK)
    }
  }
  leafAt(0, 6, 0, LEAF)
  put(0, 7, 0, STEM)
  put(0, 8, 0, STEM)
  put(0, 9, -1, STEM)

  const eyes: Cell[] = []
  // Each eye is 2×2 on its own front face, mid-face. One voxel is the highlight.
  const placeEye = (x0: number, y0: number) => {
    const cells: [number, number, boolean][] = [
      [x0, y0 + 1, true],
      [x0 + 1, y0 + 1, false],
      [x0, y0, false],
      [x0 + 1, y0, false],
    ]
    for (const [x, y, hi] of cells) {
      let zFront = -99
      for (let z = 8; z >= -8; z--) {
        if (body.has(`${x},${y},${z}`)) {
          zFront = z
          break
        }
      }
      if (zFront < -90) continue
      body.delete(`${x},${y},${zFront}`)
      eyes.push({ x, y, z: zFront, color: hi ? EYE_HI : EYE })
    }
  }
  placeEye(-2, 2)
  placeEye(1, 2)

  const voxels = [...body.values()]
  let minY = Infinity
  for (const c of voxels) minY = Math.min(minY, c.y)
  for (const c of eyes) minY = Math.min(minY, c.y)
  // Spin around the body, not the stem tip. Floor sits just under the lowest cube.
  const origin = 0.2
  for (const c of voxels) c.y -= origin
  for (const c of eyes) c.y -= origin
  return { voxels, eyes, floor: minY - origin - 0.52 }
}

function paint(mesh: InstancedMesh, cells: Cell[]) {
  const m = new Matrix4()
  const color = new Color()
  cells.forEach((c, i) => {
    m.makeTranslation(c.x, c.y, c.z)
    mesh.setMatrixAt(i, m)
    mesh.setColorAt(i, color.setHex(c.color))
  })
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
}

export default function TomatoSprite() {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const { voxels, eyes, floor } = buildTomato()
    const scene = new Scene()
    const camera = new PerspectiveCamera(28, 1, 0.1, 90)
    camera.position.set(9.2, 8.8, 48)
    camera.lookAt(2.4, 0.35, 0)

    const renderer = new WebGLRenderer({ antialias: true, alpha: true })
    renderer.outputColorSpace = SRGBColorSpace
    renderer.toneMapping = NoToneMapping
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = PCFShadowMap
    renderer.setClearColor(0x000000, 0)
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const ambient = new AmbientLight(0xffffff, 0.78)
    const sun = new DirectionalLight(0xfff4ea, 0.7)
    sun.position.set(-7, 16, 11)
    sun.target.position.set(0, 0, 0)
    sun.castShadow = true
    sun.shadow.mapSize.set(1024, 1024)
    sun.shadow.radius = 4
    sun.shadow.bias = -0.0008
    sun.shadow.normalBias = 0.04
    sun.shadow.camera.near = 1
    sun.shadow.camera.far = 48
    sun.shadow.camera.left = -14
    sun.shadow.camera.right = 14
    sun.shadow.camera.top = 14
    sun.shadow.camera.bottom = -14
    scene.add(ambient, sun, sun.target)

    const box = new BoxGeometry(1, 1, 1)
    const eyeBox = new BoxGeometry(1, 1, 1)
    const lambert = new MeshLambertMaterial()
    const body = new InstancedMesh(box, lambert, voxels.length)
    body.castShadow = true
    body.frustumCulled = false
    paint(body, voxels)
    const eyeMat = new MeshLambertMaterial()
    const eyeMesh = new InstancedMesh(eyeBox, eyeMat, eyes.length)
    eyeMesh.castShadow = true
    eyeMesh.frustumCulled = false
    paint(eyeMesh, eyes)

    const model = new Group()
    model.rotation.order = 'YXZ'
    model.add(body, eyeMesh)

    const ground = new Mesh(
      new PlaneGeometry(48, 48),
      new ShadowMaterial({ opacity: 0.22 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.y = floor
    ground.receiveShadow = true

    scene.add(model, ground)

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let reduce = motionQuery.matches
    let inView = true
    let lost = false
    let raf = 0
    let last = performance.now()
    let elapsed = 0

    let baseYaw = 0.62
    let yaw = 0
    let pitch = 0
    let targetYaw = 0
    let targetPitch = 0
    let dragging = false
    let snapping = false
    let snapFromYaw = 0
    let snapFromPitch = 0
    let snapT = 0
    let grabX = 0
    let grabY = 0
    let grabYaw = 0
    let grabPitch = 0

    let blink = 1
    let blinkPhase: 'wait' | 'close' | 'hold' | 'open' = 'wait'
    let blinkT = 0
    let blinkWait = 2.6
    let blinkAgain = false
    const eyeM = new Matrix4()
    const eyeP = new Vector3()
    const eyeQ = new Quaternion()
    const eyeS = new Vector3(1, 1, 1)

    const alive = () => !lost && inView && !document.hidden
    const needsFrames = () => alive() && (dragging || snapping || !reduce)

    const applyEyes = () => {
      eyeS.y = blink
      for (let i = 0; i < eyes.length; i++) {
        const c = eyes[i]
        eyeP.set(c.x, c.y - (1 - blink) * 0.35, c.z)
        eyeM.compose(eyeP, eyeQ, eyeS)
        eyeMesh.setMatrixAt(i, eyeM)
      }
      eyeMesh.instanceMatrix.needsUpdate = true
    }

    const stepBlink = (dt: number) => {
      if (reduce) {
        if (blink !== 1) {
          blink = 1
          applyEyes()
        }
        return
      }
      blinkT += dt
      if (blinkPhase === 'wait') {
        if (blinkT < blinkWait) return
        blinkPhase = 'close'
        blinkT = 0
      }
      if (blinkPhase === 'close') {
        const t = Math.min(1, blinkT / 0.07)
        blink = 1 - easeOut(t) * 0.86
        if (t >= 1) {
          blinkPhase = 'hold'
          blinkT = 0
        }
      } else if (blinkPhase === 'hold') {
        blink = 0.14
        if (blinkT >= 0.05) {
          blinkPhase = 'open'
          blinkT = 0
        }
      } else if (blinkPhase === 'open') {
        const t = Math.min(1, blinkT / 0.09)
        blink = 0.14 + easeOut(t) * 0.86
        if (t >= 1) {
          blink = 1
          if (blinkAgain) {
            blinkAgain = false
            blinkPhase = 'close'
            blinkT = 0
          } else {
            blinkPhase = 'wait'
            blinkT = 0
            blinkWait = 2.8 + Math.random() * 3.4
            blinkAgain = Math.random() < 0.3
          }
        }
      }
      applyEyes()
    }

    const update = (dt: number) => {
      if (!reduce && !dragging && !snapping) baseYaw += dt * 0.22
      if (dragging) {
        const k = 1 - Math.exp(-dt * 18)
        yaw += (targetYaw - yaw) * k
        pitch += (targetPitch - pitch) * k
      } else if (snapping) {
        snapT += dt
        const t = Math.min(1, snapT / SNAP_S)
        const e = easeOut(t)
        yaw = snapFromYaw * (1 - e)
        pitch = snapFromPitch * (1 - e)
        if (t >= 1) {
          yaw = 0
          pitch = 0
          snapping = false
        }
      }
      model.position.y = reduce ? 0 : Math.sin(elapsed * 1.85) * 0.22
      model.rotation.y = baseYaw + yaw
      model.rotation.x = pitch
      stepBlink(reduce ? 0 : dt)
    }

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (w < 2 || h < 2) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(dpr)
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }

    const render = () => {
      if (lost) return
      renderer.render(scene, camera)
    }

    const stop = () => {
      if (!raf) return
      cancelAnimationFrame(raf)
      raf = 0
    }

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (!reduce) elapsed += dt
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (dpr !== renderer.getPixelRatio()) resize()
      update(dt)
      render()
      if (needsFrames()) raf = requestAnimationFrame(frame)
      else raf = 0
    }

    const kick = () => {
      if (raf || lost) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }

    const beginSnap = () => {
      snapFromYaw = yaw
      snapFromPitch = pitch
      snapT = 0
      snapping = Math.abs(yaw) > 0.001 || Math.abs(pitch) > 0.001
      if (!snapping) {
        yaw = 0
        pitch = 0
      }
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      dragging = true
      snapping = false
      grabX = e.clientX
      grabY = e.clientY
      grabYaw = yaw
      grabPitch = pitch
      targetYaw = yaw
      targetPitch = pitch
      host.setPointerCapture(e.pointerId)
      kick()
    }

    const onMove = (e: PointerEvent) => {
      if (!dragging) return
      targetYaw = grabYaw + (e.clientX - grabX) * DRAG_YAW
      targetPitch = clamp(grabPitch + (e.clientY - grabY) * DRAG_PITCH, PITCH_MIN, PITCH_MAX)
    }

    const onUp = (e: PointerEvent) => {
      if (!dragging) return
      dragging = false
      if (host.hasPointerCapture(e.pointerId)) host.releasePointerCapture(e.pointerId)
      beginSnap()
      kick()
    }

    const keys = new Set<string>()
    const arrows = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])
    const applyKeys = () => {
      let y = 0
      let p = 0
      if (keys.has('ArrowLeft')) y -= 0.7
      if (keys.has('ArrowRight')) y += 0.7
      if (keys.has('ArrowUp')) p -= 0.35
      if (keys.has('ArrowDown')) p += 0.35
      targetYaw = grabYaw + y
      targetPitch = clamp(grabPitch + p, PITCH_MIN, PITCH_MAX)
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (!arrows.has(e.key) || e.repeat) return
      e.preventDefault()
      if (!dragging) {
        dragging = true
        snapping = false
        grabYaw = yaw
        grabPitch = pitch
      }
      keys.add(e.key)
      applyKeys()
      kick()
    }

    const onKeyUp = (e: KeyboardEvent) => {
      if (!keys.has(e.key)) return
      keys.delete(e.key)
      if (keys.size === 0) {
        dragging = false
        beginSnap()
      } else {
        applyKeys()
      }
      kick()
    }

    const onMotion = (e: MediaQueryListEvent) => {
      reduce = e.matches
      if (reduce) {
        blink = 1
        applyEyes()
      }
      kick()
    }

    const onVisibility = () => {
      if (document.hidden) stop()
      else kick()
    }

    const onLost = (e: Event) => {
      e.preventDefault()
      lost = true
      stop()
    }

    host.addEventListener('pointerdown', onDown)
    host.addEventListener('pointermove', onMove)
    host.addEventListener('pointerup', onUp)
    host.addEventListener('pointercancel', onUp)
    host.addEventListener('keydown', onKeyDown)
    host.addEventListener('keyup', onKeyUp)
    motionQuery.addEventListener('change', onMotion)
    document.addEventListener('visibilitychange', onVisibility)
    renderer.domElement.addEventListener('webglcontextlost', onLost)

    const ro = new ResizeObserver(() => {
      resize()
      if (!raf) {
        update(0)
        render()
      }
    })
    ro.observe(host)

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
        if (inView) kick()
        else stop()
      },
      { rootMargin: '64px' },
    )
    io.observe(host)

    resize()
    applyEyes()
    update(0)
    render()
    kick()

    return () => {
      stop()
      ro.disconnect()
      io.disconnect()
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerup', onUp)
      host.removeEventListener('pointercancel', onUp)
      host.removeEventListener('keydown', onKeyDown)
      host.removeEventListener('keyup', onKeyUp)
      motionQuery.removeEventListener('change', onMotion)
      document.removeEventListener('visibilitychange', onVisibility)
      renderer.domElement.removeEventListener('webglcontextlost', onLost)
      body.dispose()
      eyeMesh.dispose()
      box.dispose()
      eyeBox.dispose()
      lambert.dispose()
      eyeMat.dispose()
      ground.geometry.dispose()
      ;(ground.material as ShadowMaterial).dispose()
      renderer.dispose()
      host.replaceChildren()
    }
  }, [])

  return (
    <div className="tomato-stage">
      <div
        ref={hostRef}
        className="tomato-canvas"
        tabIndex={0}
        role="group"
        aria-label="Tomato voxel sprite. Drag to turn it."
      />
    </div>
  )
}
