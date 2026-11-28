import { useEffect, useRef, useState, type AnchorHTMLAttributes, type ReactNode } from 'react'
import './MetalButton.css'

// Machined obsidian + liquid-chrome pill button rendered in WebGL.
//
// Inspired by Tomat's MetalButton.swift and Libraries.dev metal-fx (MIT, (c) 2026
// Jakub Antalik), rebuilt with isotropic pill-height coordinates and an analytic
// 3D chamfered bevel normal so wide CTA buttons have crisp, unstretched liquid
// chrome reflections, strong primary-CTA contrast, and pointer-tracking specular
// lighting on hover.

export type MetalButtonStyle = 'chromatic' | 'silver' | 'gold'

export interface MetalButtonProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  children: ReactNode
  variant?: MetalButtonStyle
}

const MARGIN = 36
const RING_WIDTH = 2.4
const IDLE_FRAME_MS = 1000 / 32 // calm ~30 fps at rest
const ACTIVE_FRAME_MS = 1000 / 62 // silky ~60 fps during hover/sweep transitions

interface VariantTuning {
  tint: [number, number, number, number]
  glow: [number, number, number, number]
  shiftRed: number
  shiftBlue: number
  speed: number
}

function getTuning(variant: MetalButtonStyle, dark: boolean): VariantTuning {
  if (variant === 'silver') {
    return {
      tint: [0.92, 0.95, 1.0, 0.14],
      glow: dark ? [0.92, 0.95, 1.0, 1] : [0.55, 0.62, 0.74, 1],
      shiftRed: 0.04,
      shiftBlue: 0.05,
      speed: 0.85,
    }
  }
  if (variant === 'gold') {
    return {
      tint: [1.0, 0.82, 0.44, 0.42],
      glow: dark ? [1.0, 0.84, 0.48, 1] : [0.82, 0.66, 0.34, 1],
      shiftRed: 0.12,
      shiftBlue: 0.1,
      speed: 0.78,
    }
  }
  // Chromatic: sleek polished titanium/mercury with a restrained optical glint.
  return {
    tint: dark ? [0.74, 0.87, 1.0, 0.24] : [0.76, 0.87, 1.0, 0.2],
    glow: dark ? [0.78, 0.89, 1.0, 1] : [0.5, 0.66, 0.92, 1],
    shiftRed: 0.22,
    shiftBlue: 0.28,
    speed: 0.9,
  }
}

function pillPerimeter(w: number, h: number, r: number): number {
  return 2 * Math.max(0, w - 2 * r) + 2 * Math.max(0, h - 2 * r) + 2 * Math.PI * r
}

function pillPointAtArc(
  arc: number,
  w: number,
  h: number,
  r: number,
  inset: number,
): { x: number; y: number; tangent: number } {
  const top = Math.max(0, w - 2 * r)
  const side = Math.max(0, h - 2 * r)
  const q = (Math.PI / 2) * r
  const per = pillPerimeter(w, h, r)
  let a = per > 0 ? arc % per : 0
  if (a < 0) a += per
  const ri = Math.max(0, r - inset)

  const corner = (cx: number, cy: number, start: number, u: number) => {
    const ang = start + (r > 0 ? u / r : 0)
    return { x: cx + Math.cos(ang) * ri, y: cy + Math.sin(ang) * ri, tangent: ang + Math.PI / 2 }
  }

  if (a < top) return { x: r + a, y: inset, tangent: 0 }
  a -= top
  if (a < q) return corner(w - r, r, -Math.PI / 2, a)
  a -= q
  if (a < side) return { x: w - inset, y: r + a, tangent: Math.PI / 2 }
  a -= side
  if (a < q) return corner(w - r, h - r, 0, a)
  a -= q
  if (a < top) return { x: w - r - a, y: h - inset, tangent: Math.PI }
  a -= top
  if (a < q) return corner(r, h - r, Math.PI / 2, a)
  a -= q
  if (a < side) return { x: inset, y: h - r - a, tangent: -Math.PI / 2 }
  a -= side
  return corner(r, r, Math.PI, a)
}

function closestPerimeterPoint(
  mx: number,
  my: number,
  w: number,
  h: number,
  r: number,
  inset: number,
): { x: number; y: number; tangent: number } {
  const cx = Math.min(Math.max(mx, r), Math.max(r, w - r))
  const cy = h * 0.5
  let dx = mx - cx
  let dy = my - cy
  const len = Math.hypot(dx, dy)
  if (len < 1e-3) {
    dx = 0
    dy = -1
  } else {
    dx /= len
    dy /= len
  }
  const ri = Math.max(0, r - inset)
  return {
    x: cx + dx * ri,
    y: cy + dy * ri,
    tangent: Math.atan2(dy, dx) + Math.PI / 2,
  }
}

// MARK: - WebGL shaders (GLSL ES 1.00)

const VERT_SRC = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision highp float;

uniform vec4 u[8];

#define PI 3.14159265358979323846

float md(float x, float y) { return x - y * floor(x / y); }
vec2 md(vec2 x, float y) { return x - y * floor(x / y); }
vec3 md(vec3 x, float y) { return x - y * floor(x / y); }
vec3 permute(vec3 x) { return md(((x * 34.0) + 1.0) * x, 289.0); }
float ss(float e0, float e1, float x) { return smoothstep(e0, max(e1, e0 + 1e-6), x); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = md(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float sdRound(vec2 p, vec2 halfSize, float r) {
  vec2 q = abs(p) - halfSize + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 pillNormal(vec2 p, vec2 c, float r) {
  const float e = 0.25;
  float gx = sdRound(p + vec2(e, 0.0) - c, c, r) - sdRound(p - vec2(e, 0.0) - c, c, r);
  float gy = sdRound(p + vec2(0.0, e) - c, c, r) - sdRound(p - vec2(0.0, e) - c, c, r);
  return normalize(vec2(gx, gy) + vec2(1e-6));
}

vec4 over(vec4 dst, vec3 rgb, float a) {
  return vec4(rgb * a, a) + dst * (1.0 - a);
}

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}

float blurStroke(float d, float w, float s) {
  return 1.0 - ss(w * 0.5 - 1.2 * s - 0.3, w * 0.5 + 1.2 * s + 0.3, d);
}

// Physically-grounded Gaussian shadow with negative spread so it tucks cleanly
// under the pill instead of bulging sideways or leaving a hard smoothstep shelf.
float softShadow(vec2 q, vec2 c, float radius, float offsetY, float spread, float sigma) {
  vec2 hs = max(c - vec2(spread), vec2(1.0));
  float r = max(radius - spread, 0.0);
  float d = sdRound(q - vec2(0.0, offsetY) - c, hs, r);
  float x = max(d, 0.0) / max(sigma, 0.5);
  return exp(-x * x * 1.35) * (1.0 - ss(sigma * 2.2, sigma * 2.7, max(d, 0.0)));
}

// Liquid-mercury reflection curve: bright mirror peaks, silky steel midtones, deep gunmetal valleys.
float chromeBand(float phase) {
  float p = fract(phase);
  // Sharp primary mirror highlight
  float hi1 = exp(-pow((p - 0.16) / 0.085, 2.0));
  // Secondary soft brushed-metal reflection
  float hi2 = 0.62 * exp(-pow((p - 0.62) / 0.16, 2.0));
  // Broad specular body so chrome never looks purely black
  float body = 0.34 + 0.22 * sin(p * 2.0 * PI + 0.4);
  return clamp(body + hi1 * 0.78 + hi2 * 0.42, 0.16, 1.0);
}

// Evaluates isotropic liquid chrome along the chamfered bezel.
vec3 liquidChrome(vec2 iso, vec2 nOut, float rimPos, float time, vec4 tint, float shiftR, float shiftB) {
  // Smooth organic liquid warp in isotropic (1:1) pill-height space.
  float t = time * 0.38;
  float n1 = snoise(iso * 0.68 + vec2(t * 0.42, -t * 0.28));
  float n2 = snoise(iso * 1.35 - vec2(t * 0.31, t * 0.46) + n1 * 0.35);
  float warp = n1 * 0.24 + n2 * 0.09;

  // 3D chamfered bevel profile across the rim (tilts out at outer edge, flat crown, tilts in at seam).
  float tilt = cos(rimPos * PI); // +1 outer edge -> 0 crown -> -1 inner edge
  vec3 N = normalize(vec3(nOut * tilt * 0.72, 0.72));

  // Overhead + side studio reflection phase combining geometry and flowing liquid warp.
  float env = N.x * 0.46 - N.y * 0.52 + iso.x * 0.19 - iso.y * 0.26;
  float phase = env + warp - t * 0.36;

  // Subtle chromatic dispersion across R/G/B (optical titanium sheen, never neon).
  float disp = (0.55 + 0.45 * abs(n2)) * 0.032;
  float r = chromeBand(phase + disp * shiftR);
  float g = chromeBand(phase);
  float b = chromeBand(phase - disp * shiftB);

  vec3 col = vec3(r, g, b);

  // Studio overhead key light catches the upper chamfer naturally.
  float topLight = clamp(-nOut.y * 0.5 + 0.5, 0.0, 1.0);
  float crown = sin(rimPos * PI); // brightest along the machined crown
  col = mix(col, vec3(0.98, 0.99, 1.0), topLight * crown * 0.28);

  // Subtle preset tint (cool titanium / champagne gold / pure silver).
  vec3 tinted = col * mix(vec3(1.0), tint.rgb * 1.18, tint.a);
  return clamp(tinted, 0.0, 1.0);
}

void main() {
  float canvasH = u[0].y;
  float margin = u[0].z;
  float scale = u[0].w;

  vec2 size = u[1].xy;
  float radius = u[1].z;
  float ringW = u[1].w;

  float time = u[2].x;
  float hover = u[2].y;
  float press = u[2].z;
  float sweep = u[2].w;

  vec2 mouse = u[3].xy;
  bool dark = u[3].z > 0.5;

  vec2 hp = u[4].xy;
  float hTan = u[4].z;
  float hop = u[4].w;

  vec4 glowCol = u[5];
  vec4 tintCol = u[6];
  float shiftR = u[7].x;
  float shiftB = u[7].y;
  float haloLen = u[7].z;
  float speed = u[7].w;

  // Top-left canvas points (y down).
  vec2 p = vec2(gl_FragCoord.x, canvasH * scale - gl_FragCoord.y) / scale;
  vec2 q = p - vec2(margin);
  float aa = 1.0 / scale;
  vec2 c = size * 0.5;

  float d = sdRound(q - c, c, radius);
  float inside = clamp(0.5 - d / aa, 0.0, 1.0);

  vec4 col = vec4(0.0);

  // 1. Three-layer Gaussian elevation shadow (tucked underneath with negative spread).
  // When the button lifts (-1.5px CSS), the desk stays put: contact softens & fades while
  // mid/ambient penumbra drop downward and diffuse. On press, the penumbra collapses.
  float lift = hover * (1.0 - press);
  if (!dark) {
    // Warm-neutral charcoal matches #fafaf9 paper without cold blue muddiness.
    vec3 shCol = vec3(0.055, 0.055, 0.062);

    // Layer A: soft atmospheric penumbra (widens on lift, collapses on press).
    float amb = softShadow(
      q, c, radius,
      8.0 + lift * 4.5 - press * 5.5,
      6.0 + lift * 1.5 - press * 2.0,
      9.5 + lift * 3.5 - press * 5.0
    );
    col = over(col, shCol, amb * (0.065 + 0.025 * lift) * (1.0 - 0.8 * press));

    // Layer B: key elevation shadow (defines physical height cleanly beneath the pill).
    float keyS = softShadow(
      q, c, radius,
      3.5 + lift * 2.8 - press * 2.2,
      3.0 + lift * 1.5 - press * 1.5,
      4.5 + lift * 1.8 - press * 2.0
    );
    col = over(col, shCol, keyS * 0.11 * (1.0 - 0.15 * lift) * (1.0 - 0.55 * press));

    // Layer C: crisp ambient-occlusion contact seam right under the bottom lip.
    float contact = softShadow(
      q, c, radius,
      0.8 + lift * 0.7 - press * 0.4,
      1.0 + lift * 1.2 - press * 0.5,
      1.6 + lift * 1.0 - press * 0.4
    );
    col = over(col, shCol, contact * (0.16 * (1.0 - 0.35 * lift) + 0.06 * press));
  } else {
    float ambD = softShadow(
      q, c, radius,
      6.5 + lift * 3.5 - press * 4.0,
      4.0 + lift * 1.0,
      9.0 + lift * 3.0 - press * 4.0
    );
    col = over(col, vec3(0.0), ambD * 0.34 * (1.0 - 0.55 * press));

    float contactD = softShadow(
      q, c, radius,
      1.4 + lift * 0.8 - press * 0.6,
      1.0 + lift * 0.8,
      2.6 + lift * 0.8 - press * 0.8
    );
    col = over(col, vec3(0.0), contactD * 0.46);
  }

  // 2. Specular outer halo — dark mode only (on light paper, colored glow collides with shadows).
  float haloStrength = dark ? (0.34 + 0.32 * hover) : 0.0;
  if (hop * haloStrength > 0.002) {
    vec2 tg = vec2(cos(hTan), sin(hTan));
    float sd = segDist(q, hp - tg * haloLen, hp + tg * haloLen);
    float h = 0.0;
    h = h + (1.0 - h) * 0.30 * blurStroke(sd, 26.0, 9.0);
    h = h + (1.0 - h) * 0.50 * blurStroke(sd, 14.0, 4.6);
    h = h + (1.0 - h) * 0.65 * blurStroke(sd, 6.0, 2.0);
    col = over(col, glowCol.rgb, clamp(h * hop * haloStrength, 0.0, 1.0));
  }

  if (inside <= 0.0) {
    gl_FragColor = col;
    return;
  }

  // 3. Machined liquid-chrome outer bezel (isotropic coordinates, zero horizontal stretching).
  vec2 iso = (q - c) / max(size.y, 1.0);
  vec2 nOut = pillNormal(q, c, radius);
  float rimPos = clamp(-d / ringW, 0.0, 1.0);
  vec3 chrome = liquidChrome(iso, nOut, rimPos, time * speed, tintCol, shiftR, shiftB);

  // Pointer-tracking specular flare along the chrome bezel on hover.
  float mDist = length(q - mouse);
  float mRim = exp(-(mDist * mDist) / (52.0 * 52.0)) * hover;
  vec3 prismFlare = mix(vec3(0.96, 0.99, 1.0), glowCol.rgb * 1.15 + 0.25, 0.35);
  chrome = mix(chrome, clamp(prismFlare, 0.0, 1.0), clamp(mRim * 0.78, 0.0, 0.88));

  // Hover-entry diagonal mirror sweep (once per hover entry).
  float sweepU = (q.x - (q.y - c.y) * 0.45) / max(size.x, 1.0);
  float sweepBand = exp(-pow((sweepU - sweep) / 0.095, 2.0)) * ss(-0.35, -0.05, sweep) * (1.0 - ss(1.05, 1.38, sweep));
  chrome = mix(chrome, vec3(1.0), clamp(sweepBand * 0.72, 0.0, 0.8));

  // Crisp top-edge specular lip on the chrome rim.
  float dTop = sdRound(q - vec2(0.0, 0.75) - c, c, radius);
  float topLip = 1.0 - clamp(0.5 - dTop / aa, 0.0, 1.0);
  chrome = mix(chrome, vec3(1.0), topLip * 0.42);

  // 4. Anodized obsidian-titanium inner face (strong primary-CTA contrast in both light & dark mode).
  float dInner = d + ringW;
  float innerMask = clamp(0.5 - dInner / aa, 0.0, 1.0);
  float uvY = clamp(q.y / max(size.y, 1.0), 0.0, 1.0);

  vec3 topFace = dark ? vec3(0.165, 0.172, 0.195) : vec3(0.145, 0.152, 0.175);
  vec3 botFace = dark ? vec3(0.088, 0.092, 0.106) : vec3(0.072, 0.076, 0.090);
  vec3 face = mix(topFace, botFace, pow(uvY, 0.9));

  // Subtle convex dome sheen near the upper half of the anodized face.
  float dome = (1.0 - ss(0.0, 0.52, uvY)) * 0.045;
  face += vec3(dome * 0.92, dome * 0.96, dome * 1.08);

  // Subtle cool chrome reflection caught right inside the bezel edge.
  float dinInner = max(-dInner, 0.0);
  float edgeReflect = (1.0 - ss(0.0, 4.0, dinInner)) * (0.10 + 0.08 * hover);
  face = mix(face, chrome, edgeReflect);

  // Silky pointer-tracking anodized spotlight on hover.
  float mSpot = exp(-(mDist * mDist) / (96.0 * 96.0)) * hover;
  face += mix(vec3(0.085, 0.095, 0.12), glowCol.rgb * 0.12, 0.35) * mSpot;

  // Hover-entry diagonal mirror sheen gliding across the satin face.
  face += vec3(0.13, 0.145, 0.17) * sweepBand;

  // Tactile press darkening.
  face *= (1.0 - 0.08 * press);

  // Razor-crisp top inner specular catchlight + machined seam where bezel meets face.
  float dInnerTop = sdRound(q - vec2(0.0, 0.75) - c, c - vec2(ringW), max(0.0, radius - ringW));
  float innerTop = 1.0 - clamp(0.5 - dInnerTop / aa, 0.0, 1.0);
  face = mix(face, vec3(0.85, 0.9, 1.0), innerTop * (0.16 + 0.08 * hover));

  // Subtle dither to keep the dark anodized gradient band-free.
  float dither = (1.0 / 255.0) * (fract(sin(dot(0.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453123) - 0.5);
  face += dither;

  // Combine chrome bezel + anodized face with a crisp machined dark micro-groove at the seam.
  vec3 finalRgb = mix(chrome, face, innerMask);
  float groove = (1.0 - ss(0.0, 0.9, abs(dInner))) * 0.38;
  finalRgb = mix(finalRgb, vec3(0.02, 0.02, 0.03), groove);

  // Hairline outer bevel polish so the chrome edge sits cleanly on light and dark backgrounds.
  float outerRim = 1.0 - clamp(0.5 - (d + 0.65) / aa, 0.0, 1.0);
  if (!dark) {
    finalRgb = mix(finalRgb, vec3(0.06, 0.07, 0.10), outerRim * 0.18);
  }

  gl_FragColor = over(col, clamp(finalRgb, 0.0, 1.0), inside);
}
`

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
  if (!vs || !fs) {
    if (vs) gl.deleteShader(vs)
    if (fs) gl.deleteShader(fs)
    return null
  }
  const prog = gl.createProgram()
  if (!prog) {
    gl.deleteShader(vs)
    gl.deleteShader(fs)
    return null
  }
  gl.attachShader(prog, vs)
  gl.attachShader(prog, fs)
  gl.linkProgram(prog)
  gl.deleteShader(vs)
  gl.deleteShader(fs)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog)
    return null
  }
  return prog
}

export default function MetalButton({
  children,
  className = '',
  variant = 'chromatic',
  ...rest
}: MetalButtonProps) {
  const anchorRef = useRef<HTMLAnchorElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const anchor = anchorRef.current
    const canvas = canvasRef.current
    if (!anchor || !canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const program = createProgram(gl)
    if (!program) return

    const quad = gl.createBuffer()
    if (!quad) {
      gl.deleteProgram(program)
      return
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

    const posLoc = gl.getAttribLocation(program, 'a_pos')
    const uLoc = gl.getUniformLocation(program, 'u')
    if (posLoc < 0 || !uLoc) {
      gl.deleteBuffer(quad)
      gl.deleteProgram(program)
      return
    }

    gl.useProgram(program)
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)
    gl.clearColor(0, 0, 0, 0)

    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    let dark = darkQuery.matches
    let reduceMotion = motionQuery.matches
    let inView = true
    let contextLost = false

    let boxW = 0
    let boxH = 0
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    // Smooth interactive spring state for hover, press, cursor light, and entry sweep.
    let targetHover = 0
    let hover = 0
    let targetPress = 0
    let press = 0
    let targetMx = 0
    let targetMy = 0
    let mx = 0
    let my = 0
    let sweep = -1
    let sweeping = false

    const uniforms = new Float32Array(8 * 4)
    const startMs = performance.now()
    let frozenAt: number | null = reduceMotion ? 3.2 : null
    let offsetSec = 0
    let rafId = 0
    let lastDrawMs = -Infinity
    let lastTickMs = performance.now()

    const syncSize = () => {
      const w = Math.max(1, Math.round(anchor.offsetWidth))
      const h = Math.max(1, Math.round(anchor.offsetHeight))
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2)
      if (w === boxW && h === boxH && nextDpr === dpr) return false
      const firstInit = boxW === 0
      boxW = w
      boxH = h
      dpr = nextDpr
      if (firstInit) {
        mx = targetMx = boxW * 0.5
        my = targetMy = boxH * 0.35
      }
      const cw = Math.round((boxW + 2 * MARGIN) * dpr)
      const ch = Math.round((boxH + 2 * MARGIN) * dpr)
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
      }
      gl.viewport(0, 0, cw, ch)
      return true
    }

    const nowSec = () => (performance.now() - startMs) / 1000 - offsetSec

    const drawFrame = (timeSec: number) => {
      if (contextLost || boxW < 1 || boxH < 1) return
      const tuning = getTuning(variant, dark)
      const radius = Math.min(boxW, boxH) / 2
      const canvasW = canvas.width / dpr
      const canvasH = canvas.height / dpr
      const per = pillPerimeter(boxW, boxH, radius)

      // Idle halo glides calmly along the perimeter; on hover it smoothly locks to the cursor.
      const idlePt = pillPointAtArc(timeSec * 22 * tuning.speed, boxW, boxH, radius, 1.2)
      const curPt = closestPerimeterPoint(mx, my, boxW, boxH, radius, 1.2)
      const hx = idlePt.x + (curPt.x - idlePt.x) * hover
      const hy = idlePt.y + (curPt.y - idlePt.y) * hover
      const hTan = hover > 0.35 ? curPt.tangent : idlePt.tangent
      const hop = 0.72 + 0.28 * hover
      const ratio = per / pillPerimeter(140, 40, 20)
      const haloLen = Math.min(18, Math.max(4, 7.5 * ratio)) * (1 + 0.25 * hover)

      let o = 0
      // u[0]: canvasW, canvasH, margin, dpr
      uniforms[o++] = canvasW
      uniforms[o++] = canvasH
      uniforms[o++] = MARGIN
      uniforms[o++] = dpr
      // u[1]: boxW, boxH, radius, ringWidth
      uniforms[o++] = boxW
      uniforms[o++] = boxH
      uniforms[o++] = radius
      uniforms[o++] = RING_WIDTH
      // u[2]: time, hover, press, sweep
      uniforms[o++] = timeSec
      uniforms[o++] = hover
      uniforms[o++] = press
      uniforms[o++] = sweep
      // u[3]: mouseX, mouseY, dark, 0
      uniforms[o++] = mx
      uniforms[o++] = my
      uniforms[o++] = dark ? 1 : 0
      uniforms[o++] = 0
      // u[4]: haloX, haloY, haloTan, haloOpacity
      uniforms[o++] = hx
      uniforms[o++] = hy
      uniforms[o++] = hTan
      uniforms[o++] = hop
      // u[5]: glowColor
      uniforms[o++] = tuning.glow[0]
      uniforms[o++] = tuning.glow[1]
      uniforms[o++] = tuning.glow[2]
      uniforms[o++] = tuning.glow[3]
      // u[6]: tintColor
      uniforms[o++] = tuning.tint[0]
      uniforms[o++] = tuning.tint[1]
      uniforms[o++] = tuning.tint[2]
      uniforms[o++] = tuning.tint[3]
      // u[7]: shiftRed, shiftBlue, haloLen, speed
      uniforms[o++] = tuning.shiftRed
      uniforms[o++] = tuning.shiftBlue
      uniforms[o++] = haloLen
      uniforms[o++] = tuning.speed

      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform4fv(uLoc, uniforms)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const isInteractive = () =>
      targetHover > 0 ||
      hover > 0.005 ||
      targetPress > 0 ||
      press > 0.005 ||
      sweeping

    const shouldAnimate = () => !contextLost && !reduceMotion && inView && !document.hidden

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    }

    const stepPhysics = (dt: number) => {
      const kHover = 1 - Math.exp(-dt * 10)
      const kPress = 1 - Math.exp(-dt * 18)
      const kMouse = 1 - Math.exp(-dt * 14)
      hover += (targetHover - hover) * kHover
      press += (targetPress - press) * kPress
      mx += (targetMx - mx) * kMouse
      my += (targetMy - my) * kMouse
      if (Math.abs(hover - targetHover) < 0.002) hover = targetHover
      if (Math.abs(press - targetPress) < 0.002) press = targetPress
      if (sweeping) {
        sweep += dt * 2.15
        if (sweep > 1.55) {
          sweeping = false
          sweep = -1
        }
      }
    }

    const tick = (nowMs: number) => {
      rafId = 0
      if (!shouldAnimate()) return
      const minInterval = isInteractive() ? ACTIVE_FRAME_MS : IDLE_FRAME_MS
      if (nowMs - lastDrawMs >= minInterval) {
        const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTickMs) / 1000))
        lastTickMs = nowMs
        lastDrawMs = nowMs
        syncSize()
        stepPhysics(dt)
        drawFrame(nowSec())
      }
      rafId = requestAnimationFrame(tick)
    }

    const refreshClock = () => {
      if (shouldAnimate()) {
        if (frozenAt !== null) {
          offsetSec = (performance.now() - startMs) / 1000 - frozenAt
          frozenAt = null
        }
        if (!rafId) {
          lastDrawMs = -Infinity
          lastTickMs = performance.now()
          rafId = requestAnimationFrame(tick)
        }
      } else {
        if (frozenAt === null) {
          frozenAt = reduceMotion ? 3.2 : nowSec()
        }
        stopLoop()
        syncSize()
        drawFrame(frozenAt)
      }
    }

    const updatePointer = (e: PointerEvent) => {
      const rect = anchor.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      targetMx = ((e.clientX - rect.left) / rect.width) * boxW
      targetMy = ((e.clientY - rect.top) / rect.height) * boxH
    }

    const onPointerEnter = (e: PointerEvent) => {
      targetHover = 1
      updatePointer(e)
      // Snap cursor start position on entry so the spotlight blooms right under the pointer.
      if (hover < 0.05) {
        mx = targetMx
        my = targetMy
      }
      if (!reduceMotion) {
        sweep = -0.35
        sweeping = true
      } else {
        hover = 1
        drawFrame(frozenAt ?? 3.2)
      }
    }

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e)
    }

    const onPointerLeave = () => {
      targetHover = 0
      targetPress = 0
      if (reduceMotion) {
        hover = 0
        press = 0
        drawFrame(frozenAt ?? 3.2)
      }
    }

    const onPointerDown = (e: PointerEvent) => {
      targetPress = 1
      updatePointer(e)
      if (reduceMotion) {
        press = 1
        drawFrame(frozenAt ?? 3.2)
      }
    }

    const onPointerUp = () => {
      targetPress = 0
      if (reduceMotion) {
        press = 0
        drawFrame(frozenAt ?? 3.2)
      }
    }

    const ro = new ResizeObserver(() => {
      if (syncSize()) {
        drawFrame(frozenAt ?? nowSec())
      }
    })
    ro.observe(anchor)

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
        refreshClock()
      },
      { rootMargin: '64px' },
    )
    io.observe(anchor)

    const onDarkChange = (e: MediaQueryListEvent) => {
      dark = e.matches
      drawFrame(frozenAt ?? nowSec())
    }
    const onMotionChange = (e: MediaQueryListEvent) => {
      reduceMotion = e.matches
      refreshClock()
    }
    const onVisibility = () => refreshClock()
    const onContextLost = (e: Event) => {
      e.preventDefault()
      contextLost = true
      stopLoop()
      setReady(false)
    }

    anchor.addEventListener('pointerenter', onPointerEnter)
    anchor.addEventListener('pointermove', onPointerMove)
    anchor.addEventListener('pointerleave', onPointerLeave)
    anchor.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', onPointerUp)
    darkQuery.addEventListener('change', onDarkChange)
    motionQuery.addEventListener('change', onMotionChange)
    document.addEventListener('visibilitychange', onVisibility)
    canvas.addEventListener('webglcontextlost', onContextLost)

    syncSize()
    drawFrame(frozenAt ?? nowSec())
    setReady(true)
    refreshClock()

    return () => {
      stopLoop()
      ro.disconnect()
      io.disconnect()
      anchor.removeEventListener('pointerenter', onPointerEnter)
      anchor.removeEventListener('pointermove', onPointerMove)
      anchor.removeEventListener('pointerleave', onPointerLeave)
      anchor.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointerup', onPointerUp)
      darkQuery.removeEventListener('change', onDarkChange)
      motionQuery.removeEventListener('change', onMotionChange)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.removeEventListener('webglcontextlost', onContextLost)
      gl.deleteBuffer(quad)
      gl.deleteProgram(program)
    }
  }, [variant])

  return (
    <a
      ref={anchorRef}
      className={`metal-btn ${className}`.trim()}
      data-metal-ready={ready ? 'true' : 'false'}
      {...rest}
    >
      <canvas ref={canvasRef} className="metal-btn-canvas" aria-hidden="true" />
      <span className="metal-btn-label">{children}</span>
    </a>
  )
}
