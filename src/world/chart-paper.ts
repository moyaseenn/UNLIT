// Everything on the captain's table that is written or drawn, made here with pen and brush on plain sheets, no picture is loaded (docs/research/real/chart-table.md):
// the old sea chart (the lines of the winds first, as pale as a pencil, then coasts, depths, a rose, a ladder of degrees round it, and what the years do to paper),
// the page of the ferry's log that says what an island has, and the boards with the islands' names.
import { rng, type Rng } from './pen'

/** where a little island stands on the chart, how far its coast reaches, and a number that makes its coast its own */
export interface Shore { x: number; z: number; r: number; seed: number }
type C = CanvasRenderingContext2D
type P2 = [number, number]
const TAU = Math.PI * 2, INK = '#3a2318', RED = '#a2402c'
export const canvas = (w: number, h: number): [HTMLCanvasElement, C] => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] }

/** Old paper: honey in the middle, brown at its rim and along its folds, painted with a wide brush. What is torn off its rim is cut out (see-through). folds: parts of its width and of its height */
function sheet(g: C, w: number, h: number, r: Rng, folds: [number[], number[]], torn = 1): void {
  g.fillStyle = '#d3ac72'; g.fillRect(0, 0, w, h); g.lineCap = 'round'; const u = Math.min(w, h) / 1000
  for (let i = 0; i < 460; i++) { // wide strokes one over the other, no two the same
    const x = r.range(-0.1, 1.05) * w, y = r() * h, l = r.range(120, 420) * u, edge = Math.min(x / w, 1 - x / w, y / h, 1 - y / h)
    g.strokeStyle = edge < 0.07 && r.chance(0.6) ? r.pick(['#b98a50', '#a87a44', '#c39658']) : r.pick(['#dcb880', '#cfa668', '#d8b27a', '#e2c08a', '#c99f62', '#d5b07a'])
    g.globalAlpha = r.range(0.1, 0.34); g.lineWidth = r.range(10, 46) * u; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y + r.range(-14, 14) * u, x + l, y + r.range(-10, 10) * u); g.stroke()
  }
  for (let i = 0; i < 900; i++) { // a brown rim, where hands held it for a hundred years
    const side = i % 4, q = r(), d = Math.abs(r() + r() - 1) * 62 * u, x = side < 2 ? q * w : side === 2 ? d : w - d, y = side === 0 ? d : side === 1 ? h - d : q * h
    g.globalAlpha = r.range(0.05, 0.16); g.fillStyle = r.pick(['#7c4d24', '#8a5a2c', '#6d4322']); g.beginPath(); g.ellipse(x, y, r.range(14, 60) * u, r.range(6, 22) * u, side < 2 ? 0 : TAU / 4, 0, TAU); g.fill()
  }
  // a fold is a dark hair with a pale one beside it, and where two of them cross it's worn through
  const crease = (x0: number, y0: number, x1: number, y1: number): void => { for (const [d, col, a, lw] of [[0, '#7a5028', 0.42, 2.2], [2.6, '#f2d8a4', 0.5, 2.4], [-7, '#a3753e', 0.13, 12]] as const) { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = lw * u; g.beginPath(); for (let i = 0; i <= 26; i++) { const t = i / 26, o = (d + r.range(-1, 1)) * u, x = x0 + (x1 - x0) * t + (y1 !== y0 ? o : 0), y = y0 + (y1 - y0) * t + (y1 === y0 ? o : 0); if (i) g.lineTo(x, y); else g.moveTo(x, y) } g.stroke() } }
  for (const x of folds[0]) crease(x * w, 0, x * w, h); for (const y of folds[1]) crease(0, y * h, w, y * h)
  for (const x of folds[0]) for (const y of folds[1]) { g.globalAlpha = 0.5; g.fillStyle = '#8a5a2c'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(x * w + r.range(-9, 9) * u, y * h + r.range(-7, 7) * u, r.range(2, 7) * u, r.range(2, 5) * u, r() * 3, 0, TAU); g.fill() } }
  g.globalAlpha = 1; if (!torn) return
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'
  const run = (n: number, at: (t: number, d: number) => P2): void => { g.beginPath(); g.moveTo(...at(0, -40)); let d = 4; for (let i = 0; i <= n; i++) { d = Math.max(1.5, Math.min(13, d + r.range(-3.4, 3.4))); const nick = r.chance(0.035) ? r.range(10, 30) * torn : 0; g.lineTo(...at(i / n, (d + nick) * u)) } g.lineTo(...at(1, -40)); g.closePath(); g.fill() }
  run(90, (t, d) => [t * w, d]); run(90, (t, d) => [t * w, h - d]); run(54, (t, d) => [d, t * h]); run(54, (t, d) => [w - d, t * h]); g.globalCompositeOperation = 'source-over'
}
/** A pen line that swells and thins out a little, as from a hand. */
function hand(g: C, pts: P2[], wide: number, col: string, a = 1, r?: Rng, close = false): void {
  g.strokeStyle = col; g.globalAlpha = a; g.lineJoin = g.lineCap = 'round'; const n = pts.length, m = close ? n : n - 1
  for (let i = 0; i < m; i++) { g.lineWidth = wide * (r ? r.range(0.72, 1.3) : 1); g.beginPath(); g.moveTo(...pts[i]!); g.lineTo(...pts[(i + 1) % n]!); g.stroke() }
  g.globalAlpha = 1
}
/** How far the coast is from the middle of an island in this direction, 1 = its radius. */
export const coast = (seed: number, a: number): number => 1 + 0.075 * Math.sin(a * 3 + seed) + 0.05 * Math.sin(a * 5 + seed * 2.3) + 0.035 * Math.sin(a * 9 + seed * 4.1) + 0.02 * Math.sin(a * 17 + seed * 1.7)

/** The chart, `wide` times `deep` in the table's own measure, `px` dots for one of them. The coasts lie round the feet of the little islands. */
export function chartPaper(wide: number, deep: number, px: number, shores: Shore[], title: { x: number; z: number; w: number }, rose: { x: number; z: number; r: number }): HTMLCanvasElement {
  const w = Math.round(wide * px), h = Math.round(deep * px), [c, g] = canvas(w, h), r = rng(1882), X = (x: number) => (x + wide / 2) * px, Z = (z: number) => (z + deep / 2) * px
  sheet(g, w, h, r, [[0.25, 0.5, 0.75], [0.5]])
  g.save(); g.beginPath(); const rim = 0.34 * px; g.rect(rim, rim, w - 2 * rim, h - 2 * rim); g.clip()
  // the winds: sixteen places on a circle and one in its middle, a line from each to the others. They come first and are pale, everything else lies on top of them
  const O: P2 = [X(0.4), Z(-0.1)], R = deep * 0.62 * px
  for (let i = 0; i <= 16; i++) { const k: P2 = i < 16 ? [O[0] + Math.cos((i / 16) * TAU) * R, O[1] + Math.sin((i / 16) * TAU) * R] : O; for (let j = 0; j < 32; j += i < 16 ? 2 : 1) { const a = (j / 32) * TAU; g.globalAlpha = i === 16 ? 0.24 : 0.15; g.strokeStyle = j % 4 === 0 ? '#4a2f1c' : j % 2 ? RED : '#2f6b52'; g.lineWidth = 0.011 * px; g.beginPath(); g.moveTo(...k); g.lineTo(k[0] + Math.cos(a) * w, k[1] + Math.sin(a) * w); g.stroke() } }
  g.globalAlpha = 1
  for (const s of shores) {
    const x = X(s.x), z = Z(s.z), ring = (k: number, wob = 0): P2[] => Array.from({ length: 96 }, (_, i) => { const a = (i / 96) * TAU, q = s.r * (coast(s.seed, a) + k) + wob * Math.sin(a * 7 + s.seed); return [x + Math.cos(a) * q * px, z + Math.sin(a) * q * px] })
    // the water close to it: a wash of blue green, darkest at the coast, with the brush going round
    const wash = g.createRadialGradient(x, z, s.r * 0.85 * px, x, z, s.r * 1.62 * px); wash.addColorStop(0, 'rgba(38,120,126,.66)'); wash.addColorStop(0.4, 'rgba(52,138,138,.36)'); wash.addColorStop(1, 'rgba(70,150,144,0)'); g.fillStyle = wash; g.beginPath(); g.arc(x, z, s.r * 1.65 * px, 0, TAU); g.fill()
    for (let i = 0; i < 46; i++) { const a = r() * TAU, q = s.r * (coast(s.seed, a) + r.range(0.03, 0.36)); g.globalAlpha = r.range(0.07, 0.2); g.strokeStyle = r.pick(['#1f6a74', '#3c9a96', '#2a7c84']); g.lineWidth = r.range(0.03, 0.09) * px; g.beginPath(); g.arc(x, z, q * px, a, a + r.range(0.2, 0.6)); g.stroke() }
    // lines that follow the coast out into the water, each one thinner and further from the last
    ;[0.06, 0.13, 0.22, 0.33, 0.46].forEach((k, i) => hand(g, ring(k, 0.004 * i), (0.014 - i * 0.0018) * px, '#1f5560', 0.5 - i * 0.08, r, true))
    g.fillStyle = '#c69a5c'; g.beginPath(); ring(0).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); hand(g, ring(0), 0.036 * px, INK, 0.92, r, true)
    for (let i = 0; i < 120; i++) { const a = (i / 120) * TAU + r.range(-0.01, 0.01), q = s.r * coast(s.seed, a), l = r.range(0.05, 0.13); hand(g, [[x + Math.cos(a) * (q - 0.012) * px, z + Math.sin(a) * (q - 0.012) * px], [x + Math.cos(a + 0.02) * (q - l) * px, z + Math.sin(a + 0.02) * (q - l) * px]], 0.013 * px, INK, 0.7) } // short strokes on the land side say: steep
  }
  // depths: small numbers, close together near a shore, and here and there a rock (a little star)
  g.textAlign = 'center'; g.textBaseline = 'middle'; const put: P2[] = []
  for (let i = 0; i < 1100 && put.length < 170; i++) {
    const x = r.range(-wide / 2 + 0.55, wide / 2 - 0.55), z = r.range(-deep / 2 + 0.55, deep / 2 - 0.55), near = Math.min(...shores.map(s => Math.hypot(x - s.x, z - s.z) - s.r * 1.12))
    if (near < 0.16 || Math.hypot(x - rose.x, z - rose.z) < rose.r * 1.5 || (Math.abs(x - title.x) < title.w * 0.66 && Math.abs(z - title.z) < 0.7) || put.some(q => Math.hypot(q[0] - x, q[1] - z) < 0.27 + near * 0.32)) continue
    put.push([x, z]); g.globalAlpha = 0.62; g.fillStyle = INK; g.font = `${0.17 * px}px "Unlit Hand", serif`; g.fillText(String(Math.max(2, Math.round(3 + near * 9 + r.range(-1.6, 2.4)))), X(x), Z(z))
    if (r.chance(0.06)) for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI, qx = X(x + 0.17), qz = Z(z + 0.12), l = 0.05 * px; hand(g, [[qx - Math.cos(a) * l, qz - Math.sin(a) * l], [qx + Math.cos(a) * l, qz + Math.sin(a) * l]], 0.014 * px, INK, 0.75) }
  }
  g.globalAlpha = 1; g.restore()
  windRose(g, X(rose.x), Z(rose.z), rose.r * px); degrees(g, w, h, px, r); whale(g, X(title.x), Z(title.z), title.w * px, px)
  // somebody's mug stood here once
  for (let i = 0; i < 40; i++) { const t = r() * TAU; g.globalAlpha = r.range(0.03, 0.12); g.strokeStyle = '#5a2f12'; g.lineWidth = r.range(0.015, 0.05) * px; g.beginPath(); g.ellipse(X(-wide * 0.235), Z(deep * 0.02), 0.36 * px, 0.35 * px, 0, t, t + r.range(0.3, 1.3)); g.stroke() }
  g.globalAlpha = 1; return c
}
/** The rose of the winds: sixteen points, each half dark and half pale, and a lily to the north. */
function windRose(g: C, x: number, y: number, R: number): void {
  g.save(); g.translate(x, y); g.lineJoin = 'round'; g.strokeStyle = INK
  g.fillStyle = '#d9b27a'; g.globalAlpha = 0.9; g.beginPath(); g.arc(0, 0, R * 1.02, 0, TAU); g.fill(); g.globalAlpha = 1
  for (const q of [1, 0.93, 0.5]) { g.lineWidth = R * 0.02; g.beginPath(); g.arc(0, 0, R * q, 0, TAU); g.stroke() }
  for (let i = 0; i < 64; i++) { const a = (i / 64) * TAU, q = i % 2 ? 0.965 : 0.93; g.lineWidth = R * 0.014; g.beginPath(); g.moveTo(Math.cos(a) * R * q, Math.sin(a) * R * q); g.lineTo(Math.cos(a) * R, Math.sin(a) * R); g.stroke() }
  const point = (a: number, l: number, b: number, dark: string, light: string): void => { const T: P2 = [Math.sin(a) * l, -Math.cos(a) * l]; for (const [d, col] of [[-1, light], [1, dark]] as const) { g.fillStyle = col; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a + d * b) * R * 0.21, -Math.cos(a + d * b) * R * 0.21); g.lineTo(...T); g.closePath(); g.fill(); g.lineWidth = R * 0.018; g.stroke() } }
  for (let i = 1; i < 16; i += 2) point((i / 16) * TAU, R * 0.56, 0.36, '#8a5a34', '#e0bd84')
  for (let i = 1; i < 8; i += 2) point((i / 8) * TAU, R * 0.76, 0.5, '#1f5f63', '#79b3a4')
  for (let i = 0; i < 4; i++) point((i / 4) * TAU, R * 0.93, 0.6, RED, '#eec58a')
  g.fillStyle = '#b98330'; g.beginPath(); g.arc(0, 0, R * 0.09, 0, TAU); g.fill(); g.lineWidth = R * 0.02; g.stroke()
  g.translate(0, -R * 1.2); g.fillStyle = RED; const s = R * 0.2 // the lily
  g.beginPath(); g.moveTo(0, -s * 1.1); g.bezierCurveTo(s * 0.5, -s * 0.5, s * 0.35, -s * 0.1, s * 0.12, s * 0.25); g.lineTo(-s * 0.12, s * 0.25); g.bezierCurveTo(-s * 0.35, -s * 0.1, -s * 0.5, -s * 0.5, 0, -s * 1.1); g.fill()
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * s * 0.14, s * 0.2); g.bezierCurveTo(d * s * 0.3, -s * 0.5, d * s * 0.95, -s * 0.72, d * s * 0.95, -s * 0.12); g.bezierCurveTo(d * s * 0.75, -s * 0.4, d * s * 0.5, -s * 0.2, d * s * 0.36, s * 0.22); g.closePath(); g.fill() }
  g.fillRect(-s * 0.5, s * 0.22, s, s * 0.16); g.restore()
}
/** Two lines and between them a ladder of dark and pale steps: that's how a chart counts its degrees. */
function degrees(g: C, w: number, h: number, px: number, r: Rng): void {
  const a = 0.2 * px, b = 0.33 * px, nx = 46, nz = 28, dx = (w - 2 * b) / nx, dz = (h - 2 * b) / nz, t = b - a, m = t * 0.28, box = (d: number, lw: number): void => hand(g, [[d, d], [w - d, d], [w - d, h - d], [d, h - d]], lw, INK, 0.9, r, true)
  const steps = (n: number, at: (i: number) => [number, number, number, number]): void => { for (let i = 1; i < n; i += 2) { g.globalAlpha = 0.86; g.fillStyle = i % 4 === 1 ? '#7a3326' : INK; g.fillRect(...at(i)) } }
  steps(nx, i => [b + i * dx, a + m, dx, t - 2 * m]); steps(nx, i => [b + i * dx, h - b + m, dx, t - 2 * m]); steps(nz, i => [a + m, b + i * dz, t - 2 * m, dz]); steps(nz, i => [w - b + m, b + i * dz, t - 2 * m, dz]); g.globalAlpha = 1
  box(a, 0.024 * px); box(b, 0.014 * px); box(a - 0.05 * px, 0.01 * px)
}
/** Where nobody has measured anything there is a whale, and under it the bar of miles. */
function whale(g: C, x: number, y: number, w: number, px: number): void {
  g.save(); g.translate(x, y); g.scale(w, w); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = (0.026 * px) / w
  const shape = (f: () => void, fill: string | null): void => { g.beginPath(); f(); if (fill) { g.fillStyle = fill; g.fill() } g.stroke() }
  shape(() => { g.moveTo(-0.5, 0.1); g.bezierCurveTo(-0.52, -0.16, -0.3, -0.27, -0.08, -0.25); g.bezierCurveTo(0.12, -0.23, 0.2, -0.04, 0.31, -0.03); g.bezierCurveTo(0.38, -0.03, 0.39, -0.12, 0.36, -0.2); g.bezierCurveTo(0.42, -0.2, 0.46, -0.17, 0.47, -0.12); g.bezierCurveTo(0.51, -0.17, 0.57, -0.17, 0.61, -0.14); g.bezierCurveTo(0.58, -0.03, 0.5, 0.05, 0.42, 0.1); g.closePath() }, '#6d9a92')
  shape(() => { g.moveTo(-0.5, 0.1); g.bezierCurveTo(-0.46, 0.0, -0.3, 0.02, -0.16, 0.1) }, '#e6cb98'); for (const k of [0.32, 0.55, 0.78]) shape(() => { g.moveTo(-0.5 + 0.34 * k, 0.1); g.lineTo(-0.49 + 0.33 * k, 0.045) }, null)
  g.fillStyle = INK; g.beginPath(); g.ellipse(-0.27, -0.06, 0.022, 0.026, 0, 0, TAU); g.fill(); for (const d of [-1, 1]) shape(() => { g.moveTo(-0.12, -0.26); g.bezierCurveTo(-0.12, -0.4, -0.12 + d * 0.03, -0.46, -0.12 + d * 0.13, -0.39) }, null)
  g.strokeStyle = '#1f5560'; g.globalAlpha = 0.8; for (const [a, b, n] of [[-0.6, 0.1, 7], [-0.44, 0.17, 5]] as const) { g.beginPath(); for (let i = 0; i < n; i++) { const q = a + i * 0.17; g.moveTo(q, b); g.quadraticCurveTo(q + 0.045, b - 0.05, q + 0.085, b); g.quadraticCurveTo(q + 0.125, b + 0.035, q + 0.17, b) } g.stroke() } g.globalAlpha = 1
  const L = 0.86, y0 = 0.3; for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#ecca90' : INK; g.fillRect(-L / 2 + (i * L) / 6, y0, L / 6, 0.034) } g.strokeStyle = INK; g.lineWidth *= 0.6; g.strokeRect(-L / 2, y0, L, 0.034); g.restore()
}

/** What the log says about the island you picked. */
export interface Page { name: string; here: boolean; lit: number; all: number; rows: { name: string; lit: number; all: number }[]; row: number }
/** how high a page is when it's 100 wide, where its first line begins, and how far one line is from the next */
export const LOG = { high: 122, top: 32, step: 13.4 }
let blank: HTMLCanvasElement | null = null
/** One page of the ferry's log, written anew whenever something else is picked. */
export function logPage(c: HTMLCanvasElement, p: Page): void {
  const g = c.getContext('2d')!, w = c.width, h = c.height, u = w / 100
  if (blank?.width !== w) { const [b, q] = canvas(w, h), r = rng(77); sheet(q, w, h, r, [[], []], 0.5); q.globalAlpha = 0.36; q.strokeStyle = '#8c6b44'; q.lineWidth = 0.3 * u; for (let i = 0; i < 7; i++) { const y = (LOG.top + LOG.step * i) * u; q.beginPath(); q.moveTo(6 * u, y); q.lineTo(94 * u, y + r.range(-0.3, 0.3) * u); q.stroke() } blank = b }
  g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.drawImage(blank, 0, 0); g.textBaseline = 'alphabetic'
  g.fillStyle = INK; g.textAlign = 'left'; g.font = `${14.5 * u}px "Unlit Sign", serif`; g.fillText(p.name, 6.5 * u, 17 * u, 87 * u)
  g.font = `700 ${6.4 * u}px "Unlit Voice", sans-serif`; g.fillStyle = '#7a2f1f'; g.fillText(p.here ? `You are here, ${p.lit} of ${p.all} lit` : p.lit ? `${p.lit} of ${p.all} houses lit` : `${p.all} houses, all dark`, 7 * u, 26.2 * u, 86 * u)
  p.rows.forEach((q, i) => {
    const y = LOG.top + LOG.step * i, on = i === p.row
    if (on) { const r = rng(5 + i); g.lineCap = 'round'; g.globalAlpha = 0.85; for (let k = 0; k < 7; k++) { g.strokeStyle = r.pick(['#ffd057', '#f7bd3c', '#ffda74']); g.lineWidth = 2.6 * u; g.beginPath(); g.moveTo((4.6 + r.range(-1, 1)) * u, (y + 2.2 + k * 1.5) * u); g.lineTo((95 + r.range(-1.4, 1)) * u, (y + 2.0 + k * 1.5 + r.range(-0.3, 0.3)) * u); g.stroke() } g.globalAlpha = 1 } // the picked street is marked with a wide brush
    g.fillStyle = INK; g.textAlign = 'left'; g.font = `${on ? 800 : 660} ${7.5 * u}px "Unlit Voice", sans-serif`; g.fillText(q.name, 7 * u, (y + 9.4) * u, 62 * u)
    g.textAlign = 'right'; g.font = `${on ? 780 : 640} ${6.5 * u}px "Unlit Voice", sans-serif`; g.fillText(q.lit === q.all ? 'all lit' : `${q.lit} of ${q.all}`, 93 * u, (y + 9.4) * u)
  })
}
/** The board with an island's name: a painted one, and a golden one for the island that's picked. Both on one sheet, one above the other. */
export function nameBoard(name: string, says: string, w: number, h: number): HTMLCanvasElement {
  const [c, g] = canvas(w, h * 2)
  ;[['#e0bf88', ['#efd3a0', '#d2ab70', '#e8c890', '#c89e60'], '#8a3a26', '#7a2f1f'], ['#ffce4e', ['#ffda74', '#f7bd3c', '#ffe08a', '#f2b432'], '#6d2318', '#5a1f12']].forEach(([base, tones, line, small], n) => {
    const r = rng(name.length * 31 + name.charCodeAt(0)); g.save(); g.translate(0, n * h); g.beginPath(); g.rect(0, 0, w, h); g.clip(); g.fillStyle = base as string; g.fillRect(0, 0, w, h); g.lineCap = 'round'
    for (let i = 0; i < 70; i++) { g.globalAlpha = r.range(0.1, 0.3); g.strokeStyle = r.pick(tones as string[]); g.lineWidth = r.range(4, 16) * (h / 128); const y = r() * h, x = r.range(-0.2, 0.9) * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r.range(0.2, 0.6) * w, y + r.range(-3, 3)); g.stroke() }
    g.globalAlpha = 1; g.strokeStyle = line as string; g.lineWidth = h * 0.03; g.strokeRect(h * 0.075, h * 0.075, w - h * 0.15, h - h * 0.15)
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `${h * 0.46}px "Unlit Sign", serif`; g.fillText(name, w / 2, h * 0.45, w * 0.9); g.font = `760 ${h * 0.25}px "Unlit Voice", sans-serif`; g.fillStyle = small as string; g.fillText(says, w / 2, h * 0.835, w * 0.88); g.restore()
  })
  return c
}
/** where on the plate each pair of keys begins, from the left */
export const PLATE_AT = [0.035, 0.253, 0.458, 0.631, 0.831] as const
/** The plate on the rail of the table that says which key does what: keys of bone let into brass. */
export function railPlate(w: number, h: number): HTMLCanvasElement {
  const [c, g] = canvas(w, h), r = rng(31), u = h / 100; g.fillStyle = '#d9a441'; g.fillRect(0, 0, w, h); g.lineCap = 'round'
  for (let i = 0; i < 150; i++) { g.globalAlpha = r.range(0.08, 0.26); g.strokeStyle = r.pick(['#f0c668', '#c98f30', '#e6b652', '#b87f28', '#f6d584']); g.lineWidth = r.range(3, 16) * u; const x = r.range(-0.1, 1) * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r.range(0.04, 0.2) * w, y + r.range(-2, 2) * u); g.stroke() }
  g.globalAlpha = 1; g.strokeStyle = '#6b4312'; g.lineWidth = 4 * u; g.strokeRect(6 * u, 6 * u, w - 12 * u, h - 12 * u); for (const x of [20 * u, w - 20 * u]) { g.fillStyle = '#8a5a1c'; g.beginPath(); g.arc(x, h / 2, 7 * u, 0, TAU); g.fill(); g.strokeStyle = '#3f260a'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x - 5 * u, h / 2 - 3 * u); g.lineTo(x + 5 * u, h / 2 + 3 * u); g.stroke() }
  const cap = (x: number, s: string): number => { g.font = `760 ${46 * u}px "Unlit Voice", sans-serif`; const l = Math.max(62 * u, g.measureText(s).width + 30 * u); g.fillStyle = '#4a2f1c'; g.beginPath(); g.roundRect(x, 17 * u, l, 70 * u, 13 * u); g.fill(); g.fillStyle = '#f3e2bd'; g.beginPath(); g.roundRect(x + 3 * u, 17 * u, l - 6 * u, 61 * u, 11 * u); g.fill(); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x + l / 2, 50 * u); return x + l }
  const word = (x: number, s: string): number => { g.font = `760 ${46 * u}px "Unlit Voice", sans-serif`; g.fillStyle = '#3a2008'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(s, x, 52 * u); return x + g.measureText(s).width }
  const part = [[['\u2190', '\u2192'], 'island'], [['\u2191', '\u2193'], 'street'], [['Enter'], 'go'], [['P'], 'postcard'], [['Esc'], 'stay']] as const, start = PLATE_AT
  part.forEach(([keys, s], i) => { let x = start[i]! * w; for (const k of keys) x = cap(x, k) + 8 * u; word(x + 6 * u, s) }); return c
}
/** A painted board with a few big words, like the ones over the doors in town. */
export function signBoard(text: string, w: number, h: number): HTMLCanvasElement {
  const [c, g] = canvas(w, h), r = rng(12); g.fillStyle = '#e9cd98'; g.fillRect(0, 0, w, h); g.lineCap = 'round'
  for (let i = 0; i < 110; i++) { g.globalAlpha = r.range(0.1, 0.3); g.strokeStyle = r.pick(['#f4deb0', '#d9b67c', '#efd6a4', '#cfa86c']); g.lineWidth = r.range(6, 26) * (h / 220); const x = r.range(-0.2, 0.9) * w, y = r() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r.range(0.15, 0.5) * w, y + r.range(-4, 4)); g.stroke() }
  g.globalAlpha = 1; g.strokeStyle = '#8a3a26'; g.lineWidth = h * 0.035; g.strokeRect(h * 0.09, h * 0.09, w - h * 0.18, h * 0.82); g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${h * 0.66}px "Unlit Sign", serif`; g.fillText(text, w / 2, h * 0.53, w * 0.86); return c
}
