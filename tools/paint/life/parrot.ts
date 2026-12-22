// Paints the Admiral's sheet: a blue-and-yellow macaw (docs/research/real/parrot.md). Run from dev/life.html?who=parrot, window.sheet('parrot').
// His skin is cut open at the back and laid flat, so x is how far round from the middle of his front and y how high, both in shares of his height. The face is there seven times.
import { mix, type V2 } from '../../../src/world/life/flesh'
import { ACROSS, DOWN, EYE, FACE, FACE_K, faceAt, HIGH, OPEN, PLACE, WIDE } from '../../../src/world/life/parrot/paper'
import { FINGERS, wingLine } from '../../../src/world/life/parrot/wing'
import { Easel, hand, underLamp } from './easel'

// Every colour he has, as it looks in the light of a lamp
const SEEN = { gold: '#f8b431', goldPale: '#ffdd78', goldDeep: '#de8420', goldShade: '#a4531f', green: '#4a9c4b', greenPale: '#9ccc63', greenDeep: '#1f6a58', blue: '#2a7fc0', bluePale: '#6cc3e2', blueDeep: '#1f4794', violet: '#2b2f73', face: '#fbeadb', faceRose: '#f0bfae', faceShade: '#d3a19a', blush: '#ea6f5e', bib: '#2a2438', beak: '#453e50', beakPale: '#a7a0ae', beakDeep: '#2a2533', iris: '#efe28a', irisDeep: '#b9a24a', lid: '#e3b7a8', lidPale: '#f9d9c9', film: '#cfd6e2', glint: '#fffdf4', foot: '#8b818c', footPale: '#c2b8bb', footDeep: '#534a59', olive: '#c08d2b', olivePale: '#eac45c', oliveDeep: '#7c5320' }
const C = Object.fromEntries(Object.entries(SEEN).map(([k, v]) => [k, underLamp(v)])) as typeof SEEN

export function parrotSheet(): Easel {
  const e = new Easel(WIDE, HIGH)
  e.on(PLACE.skin, C.gold, () => { plumage(e); eye(e, EYE.calm) }); e.on(PLACE.wing, C.blueDeep, () => wing(e)); e.on(PLACE.cover, C.blue, () => cover(e)); e.on(PLACE.under, C.olive, () => tail(e, false)); e.on(PLACE.over, C.blue, () => tail(e, true)); e.on(PLACE.beak, C.beak, () => beak(e)); e.on(PLACE.foot, C.foot, () => foot(e)); e.on(OPEN[0], C.blue, () => open(e, false)); e.on(OPEN[1], C.gold, () => open(e, true))
  Object.values(EYE).forEach(i => e.on({ at: faceAt(i), from: [FACE[0], FACE[1]], k: FACE_K, size: [FACE[2], FACE[3]] }, C.gold, () => { plumage(e, i === EYE.blush); eye(e, i) }))
  return e
}

const EYE_AT: V2 = [0.2, 0.948]
/** the bare white face: from the beak back round the eye and down to the bib */
const FACE_LINE: V2[] = [[0.062, 0.955], [0.105, 0.985], [0.17, 1.0], [0.235, 0.995], [0.28, 0.962], [0.281, 0.915], [0.255, 0.868], [0.215, 0.822], [0.165, 0.782], [0.12, 0.768], [0.096, 0.79], [0.088, 0.84], [0.07, 0.9]]

function plumage(e: Easel, blush = false): void {
  // the chest: warm yellow, pale where the lamp lies on it, orange where it goes round and under the bib
  e.area([[-0.05, 0.6], [0.09, 0.56], [0.15, 0.42], [0.13, 0.27], [0.05, 0.2], [-0.05, 0.2]], C.goldPale, { alpha: 0.75, blur: 0.05 }); e.area([[0.24, 0.62], [0.27, 0.4], [0.26, 0.18], [0.16, 0.04], [0.5, 0], [0.5, 0.66]], C.goldDeep, { alpha: 0.85, blur: 0.045 }); e.area([[-0.05, 0.11], [0.12, 0.13], [0.3, 0.1], [0.3, -0.1], [-0.05, -0.1]], C.goldDeep, { alpha: 0.8, blur: 0.04 }); e.area([[0.34, 0.68], [0.36, 0.4], [0.33, 0.1], [0.8, 0], [0.8, 0.7]], C.goldShade, { alpha: 0.8, blur: 0.03 })
  // his back, his neck behind and the crown: blue, and green in front of it
  e.area([[0.47, -0.1], [0.45, 0.3], [0.41, 0.56], [0.36, 0.72], [0.345, 0.84], [0.35, 0.93], [0.33, 0.985], [0.3, 1.0], [0.24, 1.01], [0.1, 1.0], [-0.05, 0.955], [-0.05, 1.35], [0.85, 1.35], [0.85, -0.1]], C.blue, { round: false })
  e.area([[-0.05, 0.955], [0.05, 0.968], [0.12, 0.995], [0.24, 1.005], [0.31, 0.995], [0.36, 1.02], [0.33, 1.12], [0.24, 1.2], [0.1, 1.24], [-0.05, 1.24]], C.green, { round: false }); e.area([[0.3, 0.98], [0.44, 0.96], [0.5, 1.1], [0.3, 1.26], [0.16, 1.26], [0.3, 1.12]], C.greenDeep, { alpha: 0.6, blur: 0.03 }); e.area([[-0.05, 0.99], [0.06, 1.0], [0.14, 1.03], [0.12, 1.08], [-0.05, 1.07]], C.greenPale, { alpha: 0.85, blur: 0.018 })
  e.area([[0.38, 0.74], [0.42, 0.92], [0.5, 1.02], [0.62, 0.9], [0.62, 0.6], [0.45, 0.6]], C.blueDeep, { alpha: 0.6, blur: 0.04 })
  // the side of his neck, warm orange up to behind the cheek, in three ragged tongues into the blue
  for (const [x, y, l, w, a] of [[0.352, 0.93, 0.05, 0.03, 60], [0.365, 0.84, 0.06, 0.036, 50], [0.385, 0.74, 0.07, 0.04, 44], [0.41, 0.63, 0.07, 0.04, 40]] as const) { const r = (a * Math.PI) / 180; e.stroke([[x - 0.02, y - 0.02], [x + Math.cos(r) * l * 0.5, y + Math.sin(r) * l * 0.4], [x + Math.cos(r) * l, y + Math.sin(r) * l]], C.goldDeep, { wide: [w, w * 0.8, 0], seed: Math.round(x * 999) }) }
  e.area([[0.295, 0.9], [0.33, 0.93], [0.335, 0.82], [0.3, 0.72], [0.255, 0.74], [0.265, 0.82]], C.gold, { alpha: 0.9, blur: 0.012 })
  // feathers on the chest: three loose groups of short strokes that follow him down, and long calm places between them
  const tick = (x: number, y: number, way: number, l: number, colour: string, w: number): void => { const a = (way * Math.PI) / 180, dx = Math.cos(a) * l, dy = Math.sin(a) * l; e.stroke([[x, y], [x + dx * 0.5 - dy * 0.16, y + dy * 0.5 + dx * 0.16], [x + dx, y + dy]], colour, { wide: [0, w, w * 0.6, 0], seed: Math.round(x * 999 + y * 77) }) }
  for (const [x, y, way, l, w] of [[0.05, 0.625, -86, 0.05, 0.014], [0.09, 0.6, -82, 0.07, 0.017], [0.135, 0.615, -78, 0.045, 0.012], [0.03, 0.43, -92, 0.055, 0.013], [0.17, 0.46, -84, 0.08, 0.018], [0.205, 0.43, -80, 0.05, 0.012], [0.075, 0.27, -90, 0.06, 0.014], [0.115, 0.245, -86, 0.045, 0.011], [0.2, 0.25, -82, 0.07, 0.016]] as const) { tick(x, y, way, l, C.goldDeep, w); tick(x - 0.012, y - 0.004, way, l * 0.7, C.goldPale, w * 0.7) }
  // the bib: broad and black under the beak, it runs up behind the cheek and ends in a point. Its lower edge is torn, like fur
  const bib: V2[] = [[-0.05, 0.86], [0.09, 0.86], [0.1, 0.78], [0.135, 0.755], [0.18, 0.772], [0.225, 0.81], [0.262, 0.856], [0.288, 0.905], [0.296, 0.9], [0.292, 0.852], [0.262, 0.792], [0.226, 0.75], [0.2, 0.716], [0.186, 0.728], [0.158, 0.69], [0.142, 0.712], [0.112, 0.672], [0.092, 0.7], [0.062, 0.664], [0.042, 0.692], [0.012, 0.66], [-0.02, 0.69], [-0.05, 0.665]]
  e.area(bib.map(([x, y]) => [x, y - 0.012] as V2), C.greenDeep, { round: false }); e.area(bib, C.bib, { round: false }); e.area(bib, 'ink', { round: false }); e.stroke([[0.03, 0.735], [0.09, 0.732], [0.145, 0.728]], C.violet, { wide: [0, 0.02, 0] })
  // the bare face: white with a little pink, darker under the beak's edge, and four rows of tiny black feathers like brush strokes, the lowest the thickest
  e.area(FACE_LINE, C.face, { over: true }); e.area([[0.06, 0.95], [0.1, 0.96], [0.11, 0.86], [0.112, 0.78], [0.09, 0.79], [0.08, 0.86]], C.faceRose, { alpha: 0.9, blur: 0.01 }); e.area([[0.28, 0.96], [0.262, 0.93], [0.24, 0.875], [0.19, 0.822], [0.2, 0.81], [0.255, 0.86], [0.285, 0.91]], C.faceShade, { alpha: 0.7, blur: 0.012 })
  if (blush) { e.spot([0.18, 0.86], [0.075, 0.05], C.blush, { alpha: 0.85, blur: 0.022, turn: 30 }); e.spot([0.11, 0.93], [0.03, 0.05], C.blush, { alpha: 0.6, blur: 0.014 }) }
  for (const [l, w] of [[[[0.112, 0.893], [0.15, 0.878], [0.195, 0.879], [0.238, 0.899]], 0.0075], [[[0.113, 0.866], [0.15, 0.85], [0.192, 0.851], [0.232, 0.871]], 0.009], [[[0.118, 0.838], [0.15, 0.823], [0.185, 0.826], [0.216, 0.844]], 0.011], [[[0.124, 0.808], [0.15, 0.797], [0.176, 0.803], [0.194, 0.815]], 0.013]] as [V2[], number][]) for (let i = 0; i < 4; i++) { const at = (t: number): V2 => { const k = t * (l.length - 1), j = Math.min(l.length - 2, Math.floor(k)); return [mix(l[j]![0], l[j + 1]![0], k - j), mix(l[j]![1], l[j + 1]![1], k - j)] }, a = i / 4 + 0.02, b = i / 4 + 0.19; e.stroke([at(a), at((a + b) / 2), at(b)], 'ink', { wide: [w * 0.5, w, 0], seed: i + Math.round(w * 9999) }) }
  e.stroke([[0.103, 0.96], [0.112, 0.915], [0.106, 0.875]], 'ink', { wide: [0, 0.006, 0], seed: 3 })
  // two nostrils in the pink band over the beak
  e.spot([0.068, 0.93], [0.012, 0.009], 'ink', { turn: 30 })
}

/** The eye, one drawing on the head: a small round pale ring with a black dot, a thin dark rim. The pupil talks, and the edge of the green over it is his brow */
function eye(e: Easel, how: number): void {
  const [cx, cy] = EYE_AT, at = (l: V2[]): V2[] => l.map(([x, y]) => [cx + x, cy + y]), wide = how === EYE.wide || how === EYE.blush, r = wide ? 0.046 : how === EYE.pin ? 0.04 : 0.042, pupil = wide ? 0.026 : how === EYE.pin ? 0.0095 : 0.0175, closed = how === EYE.shut
  const ring = (k: number): V2[] => Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2; return [Math.cos(a) * r * k, Math.sin(a) * r * k] })
  e.spot([cx, cy], [r * 1.7, r * 1.45], C.faceShade, { alpha: 0.65, blur: 0.012 })
  if (!closed) e.area(at(ring(1.2)), 'ink')
  e.spot([cx, cy], [r * 0.92, r * 0.92], C.irisDeep, { over: true }); e.spot([cx, cy - 0.002], [r * 0.78, r * 0.78], C.iris)
  if (closed || how === EYE.bored) {
    const top = closed ? -r * 1.1 : 0.004; e.area(at([[-r * 1.05, top + 0.004], [-r * 0.5, top - 0.004], [0, top - 0.006], [r * 0.5, top - 0.004], [r * 1.05, top + 0.006], [r * 0.8, r * 0.85], [0, r * 1.12], [-r * 0.8, r * 0.85]]), C.lid, { over: true }); if (closed) e.area(at(ring(1.05)), C.lid, { over: true })
    if (!closed) e.spot([cx - 0.002, cy - 0.012], [0.017, 0.015], 'ink')
    const low = closed ? -0.008 : top - 0.002; e.stroke(at([[-r * 1.15, low + 0.008], [-r * 0.5, low - 0.004], [0, low - 0.007], [r * 0.5, low - 0.004], [r * 1.15, low + 0.01]]), 'ink', { wide: [0.006, 0.012, 0.014, 0.012, 0.005] }); e.stroke(at([[-r * 0.6, 0.022], [0, 0.028], [r * 0.6, 0.022]]), C.lidPale, { wide: [0, 0.009, 0] })
  } else if (how === EYE.film) { e.area(at(ring(0.9)), C.film, { over: true }); e.spot([cx, cy], [0.018, 0.018], C.faceShade, { alpha: 0.8, blur: 0.004 }) } else { e.spot([cx - 0.002, cy], [pupil, pupil], 'ink'); e.spot([cx - 0.014, cy + 0.015], [0.0085, 0.0078], C.glint, { over: true }) }
  // the brow: the edge of the green feathers. Pulled down towards the beak when he judges, up in a bow when he's surprised
  const b = wide ? [0.052, 0.07, 0.078, 0.07, 0.044] : how === EYE.pin ? [0.004, 0.026, 0.047, 0.056, 0.05] : how === EYE.bored ? [0.032, 0.046, 0.05, 0.046, 0.03] : [0.028, 0.048, 0.058, 0.054, 0.036], xs = [-0.092, -0.045, 0, 0.045, 0.088]
  e.area(at([...xs.map((x, i) => [x, b[i]!] as V2), [0.09, 0.085], [0, 0.11], [-0.09, 0.09]]), C.green, { over: true }); e.stroke(at(xs.map((x, i) => [x, b[i]!] as V2)), 'ink', { wide: [0.006, 0.02, 0.026, 0.02, 0] }); e.stroke(at(xs.slice(0, 4).map((x, i) => [x + 0.01, b[i]! + 0.028] as V2)), C.greenPale, { wide: [0, 0.014, 0.012, 0] })
}

function beak(e: Easel): void {
  // the upper one: a pale light down the ridge, that's what you see from the front, dark at its sides. Old scratches run along it
  e.area([[0.29, 0.94], [0.345, 0.92], [0.392, 0.87], [0.418, 0.81], [0.42, 0.745], [0.4, 0.68], [0.365, 0.62], [0.33, 0.585], [0.345, 0.64], [0.375, 0.7], [0.388, 0.76], [0.378, 0.82], [0.35, 0.87], [0.31, 0.9]], C.beakPale, { alpha: 0.9, blur: 0.006 }); e.area([[0.22, 0.86], [0.29, 0.84], [0.33, 0.79], [0.342, 0.7], [0.32, 0.62], [0.29, 0.57], [0.27, 0.6], [0.31, 0.7], [0.3, 0.76], [0.22, 0.78]], C.beakDeep, { alpha: 0.9, blur: 0.008 })
  for (const [l, w] of [[[[0.3, 0.9], [0.345, 0.868], [0.37, 0.82]], 0.006], [[[0.358, 0.78], [0.366, 0.73], [0.356, 0.69]], 0.005], [[[0.32, 0.86], [0.34, 0.83]], 0.004]] as [V2[], number][]) e.stroke(l, C.beakPale, { wide: [0, w, 0] })
  e.area([[0.215, 0.812], [0.262, 0.806], [0.297, 0.786], [0.318, 0.755], [0.327, 0.715], [0.33, 0.676], [0.318, 0.63], [0.296, 0.588], [0.285, 0.575], [0.3, 0.64], [0.309, 0.7], [0.3, 0.748], [0.28, 0.77], [0.25, 0.783], [0.215, 0.79]], 'ink') // the cut between the two
  // the lower one: small, nearly black, one pale edge
  e.area([[0.13, 0.82], [0.215, 0.79], [0.25, 0.77], [0.296, 0.73], [0.31, 0.68], [0.3, 0.64], [0.13, 0.63]], C.beakDeep, { round: false }); e.stroke([[0.21, 0.68], [0.25, 0.665], [0.288, 0.668]], C.beak, { wide: [0, 0.016, 0] })
}

// the folded wing, across from its front edge and down from the shoulder
function wing(e: Easel): void {
  const X = ACROSS, Y = DOWN
  e.area([[0, -0.4 * Y], [X, -0.4 * Y], [X, -Y], [0, -Y]], C.violet, { alpha: 0.75, blur: 0.04 }); e.area([[0, -0.6 * Y], [X * 0.5, -0.62 * Y], [X * 0.45, -0.9 * Y], [0, -0.92 * Y]], C.blue, { alpha: 0.65, blur: 0.03 })
  // long feathers run down to the tip. Pale worn rims, and only some of the gaps are black
  for (const [x, a, b, w] of [[0.09, 0.62, 0.97, 0.016], [0.2, 0.58, 1, 0.026], [0.34, 0.6, 1, 0.018], [0.47, 0.57, 0.98, 0.03], [0.63, 0.6, 1, 0.02], [0.8, 0.6, 0.96, 0.024]] as const) { e.stroke([[x * X, -a * Y], [(x + 0.012) * X, -((a + b) / 2) * Y], [x * X, -b * Y]], 'ink', { wide: [w, w * 0.7, 0.004], seed: Math.round(x * 100) }); e.stroke([[(x - 0.035) * X, -(a + 0.05) * Y], [(x - 0.03) * X, -((a + b) / 2) * Y], [(x - 0.03) * X, -(b - 0.02) * Y]], C.bluePale, { wide: [0, 0.012, 0.006], alpha: 0.8, seed: Math.round(x * 50) }) }
  e.area([[-0.02, -0.55 * Y], [0.55, -0.55 * Y], [0.55, -0.7 * Y], [0.36, -0.665 * Y], [0.2, -0.705 * Y], [0.08, -0.67 * Y], [-0.02, -0.7 * Y]], 'ink', { round: false }) // the shadow of the feathers above
}
function cover(e: Easel): void {
  const X = ACROSS, Y = DOWN, P = (u: number, t: number): V2 => [u * X, -t * Y]
  e.area([P(-0.02, 0), P(0.5, 0), P(0.42, 0.2), P(0.3, 0.45), P(-0.02, 0.5)], C.bluePale, { alpha: 0.7, blur: 0.035 }); e.area([P(0.6, 0), P(1.02, 0), P(1.02, 0.7), P(0.55, 0.7), P(0.7, 0.35)], C.blueDeep, { alpha: 0.75, blur: 0.04 }); e.area([P(-0.02, 0), P(0.62, 0), P(0.3, 0.055), P(-0.02, 0.1)], C.greenPale, { alpha: 0.75, blur: 0.02 })
  // three rows of round feathers, bigger from row to row. Every row has the shadow of the one above it on it, only a few feathers get a black edge
  const rows: [t: number, n: number, deep: number][] = [[0.15, 6, 0.045], [0.29, 5, 0.06], [0.455, 4, 0.08]]
  rows.forEach(([t, n, deep], q) => {
    const tip = (i: number): V2 => P((i + 0.5) / n, t + deep), gap = (i: number): V2 => P(i / n, t), line: V2[] = [P(-0.02, t)]; for (let i = 0; i < n; i++) line.push(P((i + 0.18) / n, t + deep * 0.75), tip(i), P((i + 0.82) / n, t + deep * 0.75), gap(i + 1))
    e.area([...line.map(([x, y]) => [x + 0.006, y - 0.018] as V2), P(1.05, t - 0.05), P(-0.02, t - 0.05)], C.violet, { round: false, alpha: 0.7 }); e.area([...line, P(1.05, t - 0.09), P(-0.02, t - 0.09)], q === 1 ? C.blue : C.blue, { round: false }); e.area([P(-0.02, t + deep * 0.5), P(0.42, t + deep * 0.5), P(0.4, t - 0.09), P(-0.02, t - 0.09)], C.bluePale, { alpha: 0.5, blur: 0.02 })
    for (let i = 0; i < n; i++) { const inked = (i * 7 + q * 3) % 5 < 3, w = [0.013, 0.02, 0.015, 0.024][(i + q) % 4]!; if (inked) e.stroke([gap(i), P((i + 0.18) / n, t + deep * 0.75), tip(i), P((i + 0.82) / n, t + deep * 0.75)], 'ink', { wide: [w * 0.5, w * 0.7, w, 0], seed: i * 5 + q }); if (i % 2 === q % 2) e.stroke([P((i + 0.3) / n, t + deep * 0.35), P((i + 0.5) / n, t + deep * 0.62), P((i + 0.72) / n, t + deep * 0.42)], C.bluePale, { wide: [0, 0.014, 0], alpha: 0.9, seed: i + q }) }
  })
  // the torn lower edge
  for (const [u, t] of [[0.12, 0.6], [0.36, 0.585], [0.62, 0.6], [0.86, 0.595]] as const) e.stroke([P(u, t - 0.1), P(u + 0.01, t - 0.03), P(u, t + 0.05)], 'ink', { wide: [0, 0.014, 0.02], seed: Math.round(u * 99) })
}

function tail(e: Easel, blue: boolean): void {
  const pale = blue ? C.bluePale : C.olivePale, deep = blue ? C.violet : C.oliveDeep
  e.area([[-0.1, 0], [0.1, 0], [0.1, -0.16], [-0.1, -0.16]], deep, { alpha: 0.9, blur: 0.03 }); e.area([[0.03, 0], [0.1, 0], [0.1, -1], [0.02, -1]], deep, { alpha: 0.55, blur: 0.015 })
  for (const [x, a, b, w] of [[-0.052, 0.05, 0.37, 0.012], [0.056, 0.05, 0.38, 0.014], [-0.034, 0.1, 0.57, 0.01], [0.036, 0.12, 0.58, 0.013], [-0.016, 0.3, 0.76, 0.009], [0.018, 0.26, 0.76, 0.012], [0, 0.55, 0.97, 0.006]] as const) { e.stroke([[x, -a], [x * 1.02, -(a + b) / 2], [x * 0.98, -b]], 'ink', { wide: [w, w * 0.8, 0.003], seed: Math.round(a * 99 + x * 999) }); e.stroke([[x - 0.012, -(a + 0.08)], [x - 0.012, -(a + b) / 2], [x - 0.01, -(b - 0.02)]], pale, { wide: [0, 0.011, 0.005], alpha: 0.9, seed: Math.round(b * 99) }) }
  for (const [y, x0, x1] of [[-0.375, -0.09, -0.06], [-0.375, 0.09, 0.06], [-0.575, -0.07, -0.042], [-0.575, 0.07, 0.042], [-0.755, -0.05, -0.022], [-0.755, 0.05, 0.022]] as const) e.stroke([[x0, y + 0.012], [x1, y - 0.012]], 'ink', { wide: [0.012, 0.016] })
}

function foot(e: Easel): void {
  const rnd = hand(11); e.area([[-0.01, 0.1], [0.32, 0.1], [0.32, 0.052], [-0.01, 0.05]], C.footPale, { alpha: 0.7, blur: 0.012 }); e.area([[-0.01, 0.028], [0.32, 0.03], [0.32, -0.01], [-0.01, -0.01]], C.footDeep, { alpha: 0.85, blur: 0.01 })
  for (let x = 0.104; x < 0.27; x += 0.0135 + rnd() * 0.005) e.stroke([[x, 0.09], [x + 0.004, 0.045], [x, 0]], x % 0.04 < 0.014 ? 'ink' : C.footDeep, { wide: [0.0015, 0.0045, 0.001], seed: Math.round(x * 999) })
  for (const x of [0.03, 0.046, 0.06]) e.stroke([[x, 0.08], [x + 0.003, 0.045], [x, 0.01]], C.footDeep, { wide: [0, 0.006, 0] })
  e.area([[0.262, 0.1], [0.33, 0.1], [0.33, -0.01], [0.262, -0.01]], C.beakDeep, { round: false }); e.area([[0.268, 0.1], [0.33, 0.1], [0.33, -0.01], [0.268, -0.01]], 'ink', { round: false, alpha: 0.8 }); e.stroke([[0.272, 0.05], [0.285, 0.052]], C.beakPale, { wide: [0.01, 0.004] })
}

/** The open wing. Outside blue, inside gold, the long feathers of the hand dark and apart like fingers */
function open(e: Easel, inside: boolean): void {
  const line = (t: number, a = 0, b = 99): V2[] => wingLine(t).slice(a, b), between = (t0: number, t1: number, a: number, b: number): V2[] => [...line(t0, a, b), ...line(t1, a, b).reverse()], rib = (i: number, t: number): V2 => wingLine(t)[i]!
  const pale = inside ? C.goldPale : C.bluePale, deep = inside ? C.goldShade : C.blueDeep, mid = inside ? C.goldDeep : C.blue
  e.area(between(0.44, 1.08, 0, 18), deep, { round: false, alpha: 0.7 }); e.area(between(-0.1, 0.24, 0, 14), pale, { round: false, alpha: 0.85 }); e.area(between(0.24, 0.47, 0, 12), mid, { round: false, alpha: 0.7 }); e.area([[-0.1, 0.14], [0.13, 0.14], [0.1, -0.3], [0.03, -0.75], [-0.1, -0.75]], inside ? C.goldShade : C.violet, { alpha: 0.75, blur: 0.03 })
  e.area(between(0.72, 1.08, 6, 18), inside ? C.oliveDeep : C.violet, { round: false, alpha: 0.75 })
  // the edge of the short feathers over the long ones, and the lines of a few long ones
  for (let i = 1; i < 12; i++) { const a = rib(i - 1, 0.43), b = rib(i, i % 2 ? 0.5 : 0.46), c = rib(i + 1, 0.43); if (i % 3 !== 2) e.stroke([a, b, c], 'ink', { wide: [0, [0.012, 0.02, 0.015][i % 3]!, 0], seed: i }) }
  for (const i of [2, 4, 5, 7]) e.stroke([rib(i, 1.02), rib(i, 0.8), rib(i, 0.56)], 'ink', { wide: [0.018, 0.012, 0], seed: i }); for (const i of [3, 6]) e.stroke([rib(i, 0.98), rib(i, 0.8), rib(i, 0.6)], pale, { wide: [0.016, 0.02, 0], seed: i })
  for (const i of [9, 11, 13, 15]) e.stroke([rib(i, 1.06), rib(i, 0.8), rib(i, 0.5)], 'ink', { wide: [0.03, 0.018, 0], seed: i }); for (const i of FINGERS) e.stroke([rib(i, 0.98), rib(i, 0.8), rib(i, 0.6)], inside ? C.olivePale : C.blue, { wide: [0.008, 0.016, 0], seed: i })
}
