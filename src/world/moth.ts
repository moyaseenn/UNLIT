// The Great Moth: fourteen metres of patterned paper sitting on the gate, with an eye on each
// wing for every round of the fight. Its wings are painted here, on a canvas, stroke by stroke.
import { CanvasTexture, BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, RawShaderMaterial, Vector3, Vector4, type IUniform } from 'three'
import { bez, Pen, rng, Sink, type V2, type V3 } from './pen'
import { TAU } from './strip'

const C = { deep: '#2b1a4e', plum: '#5d2f6e', violet: '#7a5aa8', bone: '#f6e4c0', coral: '#f0725a', brick: '#b8412f', mustard: '#f2b544', mint: '#8ed3b6', ink: '#150c26', teal: '#23707f' }

type Pt = V2
interface Wing { out: Pt[]; root: Pt; box: [number, number, number, number]; eyes: [number, number, number][] }

function smooth(ctx: CanvasRenderingContext2D, pts: Pt[]) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath() }

/** Outer edge with scallops: walks a curve and pushes little arcs outwards. */
function scallop(c: Pt[], n: number, d: number): Pt[] {
  const len: number[] = [0]
  for (let i = 1; i < c.length; i++) len.push(len[i - 1]! + Math.hypot(c[i]![0] - c[i - 1]![0], c[i]![1] - c[i - 1]![1]))
  const T = len[len.length - 1]!
  return c.map(([x, y], i) => {
    const a = c[Math.max(0, i - 1)]!, b = c[Math.min(c.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1
    const k = Math.abs(Math.sin((len[i]! / T) * Math.PI * n)) * d
    return [x + (dy / m) * k, y - (dx / m) * k] as Pt
  })
}

const FORE: Wing = (() => {
  const lead = bez([0.25, 0.25], [1.4, 2.7], [4.4, 4.5], [7.0, 3.75], 30)
  const hook = bez([7.0, 3.75], [7.35, 3.1], [6.6, 2.6], [5.95, 1.9], 20)
  const outer = scallop([...hook, ...bez([5.95, 1.9], [5.5, 1.1], [5.2, 0.4], [4.75, -0.75], 40).slice(1)].reverse().reverse(), 7, -0.13)
  const back = bez([4.75, -0.75], [3.4, -0.35], [1.6, -0.5], [0.25, -0.35], 20)
  return { out: [...lead, ...outer, ...back], root: [0.2, 0], box: [0, -1.2, 7.4, 4.8], eyes: [[4.55, 2.1, 0.78], [2.35, 1.0, 0.5]] }
})()
const HIND: Wing = (() => {
  const top = bez([0.2, 0.1], [1.6, 0.35], [3.4, 0.4], [4.7, -0.35], 22)
  const outer = scallop([...bez([4.7, -0.35], [5.1, -1.5], [4.4, -2.7], [3.35, -3.2], 40), ...bez([3.35, -3.2], [3.2, -4.0], [3.1, -4.7], [2.55, -5.2], 14).slice(1), ...bez([2.55, -5.2], [2.05, -4.9], [2.2, -4.0], [2.0, -3.3], 14).slice(1), ...bez([2.0, -3.3], [1.2, -3.0], [0.6, -2.1], [0.15, -1.4], 24).slice(1)], 11, -0.11)
  return { out: [...top, ...outer], root: [0.15, -0.3], box: [0, -5.5, 5.3, 0.7], eyes: [[2.75, -1.45, 0.72]] }
})()

function paint(w: Wing, hind: boolean): { color: HTMLCanvasElement } {
  const [x0, y0, x1, y1] = w.box, S = 230
  const c = document.createElement('canvas'); c.width = Math.round((x1 - x0) * S); c.height = Math.round((y1 - y0) * S)
  const g = c.getContext('2d')!
  g.setTransform(S, 0, 0, -S, -x0 * S, y1 * S)
  g.lineJoin = g.lineCap = 'round'
  const [rx, ry] = w.root, r = rng(hind ? 5 : 9)
  const fill = (pts: Pt[], col: string) => { smooth(g, pts); g.fillStyle = col; g.fill() }
  const line = (pts: Pt[], lw: number, col = C.ink) => { smooth(g, pts); g.lineWidth = lw; g.strokeStyle = col; g.stroke() }
  const pen = (pts: Pt[], lw: number, col = C.ink) => { // tapered stroke
    g.fillStyle = col; g.beginPath()
    const L: Pt[] = [], R: Pt[] = []
    pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, t = i / (pts.length - 1), h = lw * 0.5 * (1 - 0.88 * t); L.push([p[0] - (dy / m) * h, p[1] + (dx / m) * h]); R.push([p[0] + (dy / m) * h, p[1] - (dx / m) * h]) })
    ;[...L, ...R.reverse()].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill()
  }
  g.save(); smooth(g, w.out); g.clip()
  // bands that echo the edge, from the hem inwards
  fill(w.out, C.bone)
  const bands: [number, string][] = hind
    ? [[0.955, C.brick], [0.90, C.coral], [0.845, C.bone], [0.825, C.deep], [0.70, C.plum], [0.55, C.violet], [0.40, C.coral], [0.31, C.bone], [0.285, C.deep]]
    : [[0.965, C.deep], [0.925, C.mustard], [0.885, C.deep], [0.80, C.plum], [0.665, C.bone], [0.645, C.coral], [0.555, C.brick], [0.50, C.deep], [0.335, C.violet], [0.245, C.bone], [0.225, C.plum]]
  for (const [k, col] of bands) { const wob = w.out.map(([x, y], i) => { const n = 1 + 0.012 * Math.sin(i * 0.9 + k * 30); return [rx + (x - rx) * k * n, ry + (y - ry) * k * n] as Pt }); fill(wob, col); line(wob, 0.028) }
  // hem ornaments: dots and little commas, the marks it has eaten
  const at = (i: number, k: number): Pt => { const p = w.out[Math.min(w.out.length - 1, Math.max(0, Math.round(i)))]!; return [rx + (p[0] - rx) * k, ry + (p[1] - ry) * k] }
  const n = w.out.length
  for (let i = hind ? 24 : 4; i < n - 18; i += hind ? 5 : 4) {
    const p = at(i, hind ? 0.925 : 0.845)
    g.beginPath(); g.arc(p[0], p[1], hind ? 0.055 : 0.075, 0, TAU); g.fillStyle = hind ? C.bone : C.coral; g.fill(); g.lineWidth = 0.02; g.strokeStyle = C.ink; g.stroke()
  }
  for (let i = hind ? 26 : 30; i < n - (hind ? 20 : 22); i += hind ? 6 : 5) { // quotation marks in a row
    const p = at(i, hind ? 0.765 : 0.735), q = at(i, hind ? 0.6 : 0.6), a = Math.atan2(p[1] - q[1], p[0] - q[0])
    g.save(); g.translate(p[0], p[1]); g.rotate(a - Math.PI / 2)
    for (const s of [-0.07, 0.07]) { g.beginPath(); g.arc(s, 0.04, 0.052, 0, TAU); g.fillStyle = C.bone; g.fill(); g.beginPath(); g.moveTo(s + 0.05, 0.05); g.quadraticCurveTo(s + 0.05, -0.1, s - 0.05, -0.13); g.quadraticCurveTo(s + 0.005, -0.05, s - 0.02, 0.01); g.fill() }
    g.restore()
  }
  // veins, fanning from the root
  const veins = hind ? 9 : 11
  for (let i = 0; i < veins; i++) {
    const t = hind ? 18 + (i / (veins - 1)) * (n - 40) : 14 + (i / (veins - 1)) * (n - 44)
    const e = at(t, 0.965), m: Pt = [rx + (e[0] - rx) * 0.5 + (hind ? 0.12 : -0.08), ry + (e[1] - ry) * 0.5 + (hind ? 0.1 : 0.16)]
    pen(Array.from({ length: 18 }, (_, k) => { const u = k / 17, v = 1 - u; return [v * v * rx + 2 * v * u * m[0] + u * u * e[0], v * v * ry + 2 * v * u * m[1] + u * u * e[1]] as Pt }), 0.075)
  }
  // fur strokes near the root and hatching towards the leading edge
  for (let i = 0; i < 90; i++) { const a = hind ? r.range(-1.35, 0.1) : r.range(-0.25, 1.05), k = r.range(0.35, hind ? 1.5 : 1.9); pen([[rx + Math.cos(a) * k, ry + Math.sin(a) * k], [rx + Math.cos(a) * (k + 0.34), ry + Math.sin(a) * (k + 0.34) - 0.02]], 0.04) }
  if (!hind) for (let i = 0; i < 46; i++) { const p = at(3 + i * 0.58, 0.995), q = at(3 + i * 0.58, 0.93 - 0.02 * Math.sin(i * 1.3)); pen([p, [(p[0] + q[0]) / 2 + 0.02, (p[1] + q[1]) / 2], q], 0.05) }
  // the eyes
  for (const [ex, ey, er] of w.eyes) {
    const ring = (k: number, col: string, lw = 0.03) => { g.beginPath(); g.ellipse(ex, ey, er * k, er * k * 0.94, 0.3, 0, TAU); g.fillStyle = col; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = C.ink; g.stroke() } }
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; pen([[ex + Math.cos(a) * er * 1.02, ey + Math.sin(a) * er * 0.97], [ex + Math.cos(a) * er * 1.36, ey + Math.sin(a) * er * 1.3]], 0.075, i % 2 ? C.bone : C.mustard) }
    ring(1.08, C.bone); ring(0.96, C.deep); ring(0.8, C.coral); ring(0.62, C.mustard); ring(0.4, C.ink, 0)
    g.beginPath(); g.ellipse(ex - er * 0.15, ey + er * 0.18, er * 0.12, er * 0.09, 0.4, 0, TAU); g.fillStyle = C.bone; g.fill()
  }
  g.restore()
  line(w.out, 0.07)
  return { color: c }
}

const VERT = `precision highp float; precision highp int;
in vec3 position; in vec2 uv; uniform mat4 modelMatrix, viewMatrix, projectionMatrix; out vec2 vUv; out vec2 vP; out vec3 vW;
void main() { vUv = uv; vP = position.xy; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`
const FRAG = `precision highp float; precision highp int;
in vec2 vUv; in vec2 vP; in vec3 vW; uniform sampler2D tWing; uniform vec4 uEye[2]; /* an eye on this wing: where, how big, and how far its lid has come down */ uniform float uWake, uId, uGlow; uniform vec4 uLantern; uniform mat4 viewMatrix; uniform vec3 cameraPosition;
layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() {
  vec4 t = texture(tWing, vUv); if (t.a < .5) discard;
  vec3 c = t.rgb / max(t.a, .01);
  float l = dot(c, vec3(.35, .5, .15)), warm = c.r - c.b;
  // asleep, it is only ink and moonlight. awake, its own colours, a little under the night's.
  vec3 night = l < .16 ? vec3(.028, .036, .125) : l < .30 ? vec3(.090, .110, .300) : l < .52 ? vec3(.215, .225, .515) : l < .74 ? vec3(.430, .400, .700) : vec3(.93, .87, .75);
  vec3 awake = mix(c, c * vec3(.80, .72, .98), .35);
  vec3 o = mix(night, awake, uWake);
  for (int i = 0; i < 2; i++) {
    vec4 e = uEye[i]; if (e.z <= 0.) continue;
    vec2 q = (vP - e.xy) / e.z; float r = length(q); if (r > 1.12) continue;
    o += vec3(.34, .17, .02) * uWake * (1. - e.w) * (1. - smoothstep(.2, 1.1, r)); // it burns as long as it's open
    float shut = -.42 + .5 * q.x * q.x, up = mix(1.25, shut, e.w), low = mix(-1.3, shut, e.w), lid = max(step(up, q.y), step(q.y, low));
    o = mix(o, mix(vec3(.10, .11, .30), vec3(.40, .20, .46), uWake) * (r > 1. ? .55 : 1.), lid);
    float line = 1. - smoothstep(.07, .10, abs(q.y - up)), lash = step(.0, up - q.y) * step(up - q.y, .34) * (1. - smoothstep(.10, .15, abs(fract(q.x * 2.6 + .5) - .5)));
    o = mix(o, vec3(.05, .03, .12), max(line, lash) * step(.02, e.w) * step(r, 1.06));
  }
  vec3 N = normalize(cross(dFdx(vW), dFdy(vW))); if (dot(N, cameraPosition - vW) < 0.) N = -N;
  vec3 nv = (viewMatrix * vec4(N, 0.)).xyz;
  o0 = vec4(o, 0.); o1 = vec4(nv.xy * .5 + .5, uId / 255., (2. + step(.5, uWake) + .5) / 16.);
}`

export class GreatMoth {
  /** a light of its own: it wears the colours it has eaten */
  group = new Group()
  private wings: { g: Group; side: number; hind: boolean }[] = []
  wake: IUniform = { value: 1 }
  private body: Group = new Group()
  private feelers: Group[] = []
  /** the eyes of a fight, weakest first: both hind wings, both fore wings, and last its own face */
  private lids: { wing: number; u: { value: Vector4[] } | null; at: [number, number, number]; now: number; to: number }[] = []
  private face: Group = new Group()
  private last = 0

  constructor(solid: RawShaderMaterial, shared: Record<string, IUniform>) {
    let id = 60
    for (const [w, hind] of [[HIND, true], [FORE, false]] as [Wing, boolean][]) {
      const tex = new CanvasTexture(paint(w, hind).color)
      tex.minFilter = LinearMipmapLinearFilter; tex.magFilter = LinearFilter; tex.anisotropy = 4; tex.needsUpdate = true
      const [x0, y0, x1, y1] = w.box, nx = 18, ny = 12
      const pos: number[] = [], uv: number[] = [], idx: number[] = []
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const x = x0 + ((x1 - x0) * i) / nx, y = y0 + ((y1 - y0) * j) / ny
        const z = hind ? -0.12 - 0.035 * x * x + 0.1 * Math.sin(y * 0.8) : 0.05 + 0.02 * x - 0.045 * x * x * 0.8 + 0.14 * Math.sin(y * 0.9)
        pos.push(x, y, z); uv.push(i / nx, j / ny)
        if (i < nx && j < ny) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1) }
      }
      const geo = new BufferGeometry(); geo.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); geo.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); geo.setIndex(idx)
      for (const side of [-1, 1]) {
        const mat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, uniforms: { tWing: { value: tex }, uWake: this.wake, uId: { value: id++ }, uGlow: { value: 1 }, uLantern: shared.uLantern!, uEye: { value: [0, 1].map(k => { const e = w.eyes[k]; return new Vector4(e?.[0] ?? 0, e?.[1] ?? 0, e ? e[2] * 1.12 : 0, 1) }) } } })
        const g = new Group(); const m = new Mesh(geo, mat); m.scale.x = side; m.frustumCulled = false
        g.add(m); this.group.add(g); this.wings.push({ g, side, hind })
        const [ex, ey] = w.eyes[0]!; this.lids.push({ wing: this.wings.length - 1, u: mat.uniforms.uEye as { value: Vector4[] }, at: [side * ex, ey, hind ? -0.35 : -0.55], now: 1, to: 1 })
      }
    }
    // the body: ruffs of fur over a striped tail
    const sink = new Sink(), p = new Pen(sink)
    p.free(0, 0, 0.18)
    const tuft = (y: number, r: number, h: number, mat: string, n: number) => { p.ink(mat); p.lathe([[r * 0.72, y + h], [r, y + h * 0.25], [r * 0.9, y]], n * 2, { mod: (a) => 1 + 0.09 * Math.cos(a * n) }) }
    for (let i = 7; i >= 0; i--) { const t = i / 7; tuft(-1.15 - t * 2.35, 0.52 * (1 - t * 0.72), 0.46, i % 2 ? 'plum' : 'bone', 9) }
    p.ink('plum'); p.group(() => { p.move(0, -3.7, 0); p.lathe([[0, -0.42], [0.12, 0], [0.16, 0.25]], 8) })
    tuft(-0.95, 0.66, 0.5, 'coral', 11); tuft(-0.62, 0.78, 0.55, 'bone', 12); tuft(-0.2, 0.84, 0.6, 'plum', 12); tuft(0.24, 0.76, 0.6, 'bone', 12)
    p.ink('plum'); p.ball(0, 1.08, 0.12, 0.5, { seg: 16, rings: 10, sy: 0.92 })
    for (const s of [-1, 1]) { p.ink('fire', 15); p.ball(s * 0.47, 1.16, 0.04, 0.335, { seg: 20, rings: 12 }); p.ink('ink', 14); p.ball(s * 0.55, 1.13, -0.215, 0.125, { seg: 10, rings: 7 }); p.ball(s * 0.55, 1.13, 0.3, 0.125, { seg: 10, rings: 7 }) }
    p.ink('bone'); for (const s of [-1, 1]) p.ball(s * 0.13, 0.82, 0.55, 0.13, { seg: 8, rings: 6, sy: 1.7 })
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { p.ink('brick'); p.tube([[s * 0.5, -0.1 - i * 0.35, 0.3], [s * (1.1 + i * 0.2), -0.35 - i * 0.5, 0.62], [s * (1.0 + i * 0.35), -1.7 - i * 0.55, 0.5]] as V3[], 0.055, 5) }
    // two lids of fur for the face
    const ls = new Sink(), lp = new Pen(ls); lp.free(0, 0, 0.18); for (const s of [-1, 1]) { lp.ink('plum'); lp.ball(s * 0.47, 1.16, 0.09, 0.385, { seg: 20, rings: 12 }); lp.ink('bone', 14); lp.stroke(bez([s * 0.47 - 0.26, 1.10], [s * 0.47 - 0.12, 0.98], [s * 0.47 + 0.12, 0.98], [s * 0.47 + 0.26, 1.10], 10), 0.055, 0.49) }
    const lm = new Mesh(ls.build(), solid); lm.frustumCulled = false; this.face.add(lm); this.body.add(this.face)
    this.lids.push({ wing: -1, u: null, at: [0, 1.16, 0.4], now: 1, to: 1 })
    const bm = new Mesh(sink.build(), solid); bm.frustumCulled = false; this.body.add(bm); this.group.add(this.body)
    for (const s of [-1, 1]) {
      const k = new Sink(), q = new Pen(k); q.free(0, 0, 0)
      const c = bez([0, 0], [s * 0.5, 1.0], [s * 1.6, 1.8], [s * 2.5, 1.35], 26)
      q.ink('mustard'); q.tube(c.map(([x, y]) => [x, y, 0] as V3), (t) => 0.065 - 0.04 * t, 5)
      for (let i = 3; i < 26; i++) { const [x, y] = c[i]!, [xa, ya] = c[i - 1]!, dx = x - xa, dy = y - ya, m = Math.hypot(dx, dy), L = 0.5 * Math.sin(Math.PI * (0.1 + 0.86 * (i / 26))) + 0.05; q.ink('mustard'); for (const e of [-1, 1]) q.stroke([[x, y], [x + (dx / m) * L * 0.45 - e * (dy / m) * L, y + (dy / m) * L * 0.45 + e * (dx / m) * L]], 0.07, 0, { taper: 'end' }) }
      const g = new Group(); g.position.set(s * 0.2, 1.42, 0.35); const m = new Mesh(k.build(), solid); m.frustumCulled = false; g.add(m); this.group.add(g); this.feelers.push(g)
    }
  }
  /** An eye opens (0) or shuts (1). */
  lid(n: number, to: number, now = false): void { const e = this.lids[n]; if (!e) return; e.to = to; if (now) e.now = to }
  /** Where an eye is in the world. */
  eyeAt(n: number, out: Vector3): Vector3 { const e = this.lids[n]!; return (e.wing < 0 ? this.body : this.wings[e.wing]!.g).localToWorld(out.set(...e.at)) }
  /**
   * Asleep its fore wings lie over the hind ones, and it breathes. Before a big moth can fly it shivers for a while to
   * warm its muscles: small, quick, and it goes nowhere. Then come real beats, about one a second for wings this long.
   */
  update(t: number, stir = 0, fold = 0, beat = 0) {
    const b = Math.sin(t * 1.15), q = stir * 0.075 * Math.sin(t * 57), B = beat * (0.62 * Math.sin(t * 1.15 * TAU) - 0.05)
    for (const w of this.wings) {
      const lift = 0.10 + b * (w.hind ? 0.05 : 0.075) + q + B * (w.hind ? 0.85 : 1)
      w.g.rotation.set(0, w.side * (lift + (w.hind ? 0.05 : 0.0)) * (1 - 0.55 * fold), w.side * (0.02 * b + (w.hind ? 0.3 * fold : 0.03 - 0.92 * fold)))
    }
    const d = Math.max(0, Math.min(0.05, t - this.last)); this.last = t
    for (const e of this.lids) { e.now += Math.max(-2.7 * d, Math.min(3.8 * d, e.to - e.now)); if (e.u) for (const q of e.u.value) q.w = e.now; else this.face.visible = e.now > 0.5 }
    this.body.scale.set(1 + b * 0.012, 1 + b * 0.008, 1 + b * 0.02)
    this.feelers.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * (0.05 + 0.05 * Math.sin(t * 0.9 + i) - 0.35 * fold); f.rotation.x = 0.06 * Math.sin(t * 1.3 + i * 2) + q })
  }
}
