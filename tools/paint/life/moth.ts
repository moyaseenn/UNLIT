// Paints the sheet of all moths. Plain paint without light in it. Run from dev/moth.html, window.sheet().
// Every kind has one card: a front wing, a hind wing, a strip of fur that runs round the body, one tuft. Full black on the ink sheet is ink, half black is a vein: it only gets dark when a lamp stands behind the wing.
// The real ones they were painted after are on docs/research/real/moth.md. What the night ones ate shines on their wings: their palest paint glows by itself (look.ts).
import { mix, type V2 } from '../../../src/world/life/flesh'
import { card, DOTS, KINDS, onWing, PARTS, SHEET, type Kind, type Wing } from '../../../src/world/life/moth/kinds'
import { Easel, hand, underLamp } from './easel'

/** a colour as it looks in the light of a lamp */
const C = underLamp
type Rows = { w: Wing; at: (t: number, v: number) => V2; line: (v: number, a?: number, b?: number) => V2[]; across: (t: number, a?: number, b?: number) => V2[] }
const wingOf = (w: Wing): Rows => { const at = (t: number, v: number) => onWing(w, t, v); return { w, at, line: (v, a = 0, b = 1) => Array.from({ length: 14 }, (_, i) => at(mix(a, b, i / 13), v)), across: (t, a = 0, b = 1) => Array.from({ length: 9 }, (_, i) => at(t, mix(a, b, i / 8))) } }
/** a stretch of a wing between two lines from the shoulder to the tip (v0, v1) and from here to there (t0, t1), with borders that a hand has cut */
const field = (r: Rows, t0: number, t1: number, v0: number, v1: number, seed = 1, rough = 0.012): V2[] => { const rnd = hand(seed * 31), j = ([x, y]: V2): V2 => [x + (rnd() - 0.5) * rough, y + (rnd() - 0.5) * rough]; return [...r.line(v0, t0, t1), ...r.across(t1, v0, v1), ...r.line(v1, t0, t1).reverse(), ...r.across(t0, v0, v1).reverse()].map(j) }

/** The veins: a strong front edge, a long cell in the middle, and from its end they fan out to the hem. As ink: how dark (under .5 only the light from behind shows them), as paint: a colour */
function veins(e: Easel, r: Rows, colour: string, alpha: number, wide: number, many = [0.3, 0.43, 0.55, 0.65, 0.75, 0.84, 0.92], seed = 1): void {
  const cell = 0.46
  e.stroke(r.line(0.07, 0, 0.97), colour, { wide: [wide * 2.1, wide * 1.7, wide], alpha, seed })
  for (const v of [0.24, 0.6]) e.stroke([r.at(0.02, 0.4), r.at(0.2, mix(0.42, v, 0.7)), r.at(cell, v)], colour, { wide: [wide * 1.6, wide * 1.2, wide], alpha, seed: seed + 3 })
  e.stroke([r.at(cell, 0.24), r.at(cell + 0.03, 0.42), r.at(cell, 0.6)], colour, { wide: [wide, wide * 0.8, wide], alpha, seed: seed + 4 })
  many.forEach((t, i) => { const inner = t < cell, a = inner ? r.at(0.05, 0.62) : r.at(cell + 0.01, mix(0.6, 0.24, (t - cell) / (1 - cell))), b = r.at(t, 1.02), m = inner ? r.at(t * 0.72, 0.78) : r.at(mix(cell, t, 0.62), mix(mix(0.6, 0.24, (t - cell) / (1 - cell)), 1, 0.5)); e.stroke([a, m, b], colour, { wide: [wide, wide * 0.85, wide * 1.15], alpha, seed: seed + 5 + i }) })
}
/** a line that zigzags across a wing from the front edge to the hem, like on every gray moth on every tree */
function zigzag(e: Easel, r: Rows, t: number, colour: string, wide: number, deep: number, teeth: number, alpha = 1, seed = 1, lean = 0.12): void {
  const rnd = hand(seed * 77), l: V2[] = Array.from({ length: teeth * 2 + 1 }, (_, i) => { const v = i / (teeth * 2); return r.at(t - lean * v + (i % 2 ? deep : -deep) * (0.7 + rnd() * 0.6), v) }); e.stroke(l, colour, { wide: [wide, wide * 1.3, wide * 0.8, wide], alpha, seed, cut: true })
}
/** the fringe: short strokes over the hem, a dark one and a pale one in turn */
function fringe(e: Easel, r: Rows, a: number, b: number, pale: string, dark: string | null, count: number, long = 0.1): void {
  e.area([...r.line(1 - long, a, b), ...r.line(1.12, a, b).reverse()], pale, { round: false, alpha: 0.9 })
  if (dark) for (let i = 0; i < count; i++) { const t = mix(a, b, (i + 0.5) / count), d = (b - a) / count * 0.26; e.area([r.at(t - d, 1 - long * 0.9), r.at(t + d, 1 - long * 0.8), r.at(t + d * 1.3, 1.14), r.at(t - d * 1.2, 1.14)], dark, { round: false, alpha: 0.95 }) }
}
/** a drop of ink: a small black dab, never quite round */
const drop = (e: Easel, at: V2, r: number, seed: number): void => { const rnd = hand(seed * 53 + 7); e.spot(at, [r * (0.8 + rnd() * 0.5), r * (0.7 + rnd() * 0.45)], 'ink', { turn: rnd() * 180 }); if (rnd() < 0.4) e.spot([at[0] + r * 1.1, at[1] - r * 0.6], [r * 0.34, r * 0.3], 'ink') }

interface Coat { wing: string; pale: string; shade: string; deep: string; fur: string; furPale: string; furDeep: string; belly: string; bellyDeep: string }
/** the base of every wing: one calm colour, darker where it comes out of the fur, a broad pale sweep, a warm shade towards the hem */
function ground(e: Easel, r: Rows, c: Coat, hind = false): void {
  e.area(field(r, 0.5, 1.02, 0.45, 1.1, 3), c.shade, { alpha: 0.55, blur: 0.02 }); e.area(field(r, 0.16, 0.8, 0.1, hind ? 0.55 : 0.5, 5), c.pale, { alpha: 0.8, blur: 0.016 })
  e.spot(r.at(0.02, 0.5), [0.075, 0.085], c.deep, { alpha: 0.75, blur: 0.022 }); e.area(field(r, -0.02, 0.5, 0.82, 1.1, 8), c.shade, { alpha: 0.7, blur: 0.014 })
}
/** the strip round the body. x along it, y: 0 the back, .07 the belly's underside */
function body(e: Easel, c: Coat, rings: string | null, dots: boolean): void {
  e.area([[-0.32, -0.01], [-0.03, -0.01], [-0.035, 0.08], [-0.32, 0.08]], c.belly, { round: false }); e.area([[-0.32, 0.034], [-0.02, 0.03], [-0.02, 0.08], [-0.32, 0.08]], c.bellyDeep, { round: false, alpha: 0.8 })
  const rnd = hand(41); for (let i = 0; i < 6; i++) { const x = -0.262 + i * 0.041; e.stroke([[x + 0.004, -0.004], [x - 0.004, 0.02], [x, 0.045], [x + 0.003, 0.074]], rings ?? c.bellyDeep, { wide: [0.012, 0.009, 0.013, 0.008], alpha: rings ? 0.95 : 0.75, seed: i + 2 }); if (dots) { drop(e, [x + 0.019, 0.0035], 0.0088, i + 60); drop(e, [x + 0.02, 0.041], 0.0062, i + 70) } }
  e.area([[-0.03, -0.01], [0.17, -0.01], [0.17, 0.08], [-0.03, 0.08]], c.fur, { round: false }); e.area([[-0.03, 0.045], [0.17, 0.04], [0.17, 0.08], [-0.03, 0.08]], c.furDeep, { round: false, alpha: 0.7, blur: 0.006 })
  for (let i = 0; i < 26; i++) { const x = -0.03 + rnd() * 0.17, y = rnd() * 0.05, l = 0.02 + rnd() * 0.022; e.stroke([[x, y], [x - l * 0.6, y + (rnd() - 0.5) * 0.006], [x - l, y + (rnd() - 0.5) * 0.01]], rnd() < 0.5 ? c.furPale : c.furDeep, { wide: [0, 0.006, 0], alpha: 0.55, seed: i }) }
}
/** one tuft of fur, root below, tip above: three tones and a few hairs */
function tuft(e: Easel, c: Coat): void {
  e.area([[0, 0], [0.14, 0], [0.14, 0.1], [0.1, 0.07], [0.07, 0.11], [0.035, 0.06], [0, 0.09]], c.furDeep, { round: false, alpha: 0.55, blur: 0.01 }); e.area([[0.02, 0.31], [0.12, 0.31], [0.115, 0.2], [0.085, 0.155], [0.07, 0.19], [0.045, 0.15], [0.025, 0.2]], c.furPale, { round: false })
  for (const [x, a, b, w] of [[0.05, 0.05, 0.24, 0.009], [0.088, 0.03, 0.21, 0.012], [0.105, 0.09, 0.27, 0.007]] as const) e.stroke([[x, a], [x - 0.004, mix(a, b, 0.5)], [x + 0.003, b]], c.furDeep, { wide: [w, w, 0], alpha: 0.42 })
}

const COATS: Coat[] = [
  { wing: '#f8ebce', pale: '#fffbee', shade: '#ecd3a8', deep: '#b98f6c', fur: '#fbf1da', furPale: '#fffdf4', furDeep: '#d3b18a', belly: '#f0ad3f', bellyDeep: '#c3772a' },
  { wing: '#f1f1e8', pale: '#ffffff', shade: '#d5dcd6', deep: '#9fa9a8', fur: '#fafaf2', furPale: '#ffffff', furDeep: '#c2c9c6', belly: '#eceee6', bellyDeep: '#aeb8b7' },
  { wing: '#f5b94f', pale: '#ffd77e', shade: '#e08d3a', deep: '#a9562a', fur: '#ffd548', furPale: '#fff08c', furDeep: '#d9912c', belly: '#f0a044', bellyDeep: '#b9652a' },
  { wing: '#8a86a8', pale: '#b7b4d0', shade: '#67638a', deep: '#3a3556', fur: '#9b97b8', furPale: '#cfcde2', furDeep: '#56517a', belly: '#a9a6c2', bellyDeep: '#5a557c' },
  { wing: '#4b3c58', pale: '#63506e', shade: '#35294a', deep: '#221a36', fur: '#6b5672', furPale: '#a88d92', furDeep: '#372a48', belly: '#7a6172', bellyDeep: '#3c2e49' },
  { wing: '#6d5268', pale: '#9a7680', shade: '#4a3853', deep: '#2b2038', fur: '#8a6a78', furPale: '#c7a29a', furDeep: '#4b3752', belly: '#93727b', bellyDeep: '#4d3a52' },
  { wing: '#574a66', pale: '#74668a', shade: '#3c3350', deep: '#251e38', fur: '#4a3d58', furPale: '#8f7f9f', furDeep: '#2c2340', belly: '#7a6b88', bellyDeep: '#3d3350' },
].map(c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, C(v)])) as unknown as Coat)

/** the front wing and the hind wing of each kind */
const WINGS: ((e: Easel, r: Rows, c: Coat, hind: boolean) => void)[] = [
  (e, r, c, hind) => { // white ermine: cream, and spilled ink
    ground(e, r, c, hind); veins(e, r, 'ink', 0.3, 0.0042); if (hind) { drop(e, r.at(0.42, 0.45), 0.0098, 3); drop(e, r.at(0.62, 0.82), 0.0072, 4); drop(e, r.at(0.45, 0.86), 0.0062, 5); return }
    for (const [t, v, s] of [[0.14, 0.24, 8], [0.17, 0.62, 7], [0.3, 0.12, 8], [0.31, 0.42, 10], [0.33, 0.78, 8], [0.45, 0.2, 8.5], [0.5, 0.52, 11], [0.49, 0.84, 7.5], [0.61, 0.3, 9], [0.65, 0.66, 9], [0.74, 0.14, 7], [0.77, 0.45, 9.5], [0.79, 0.8, 7], [0.88, 0.3, 6.5], [0.9, 0.66, 6]] as const) drop(e, r.at(t, v), s * 0.00098, Math.round(t * 100 + v * 10))
  },
  (e, r, c, hind) => { // satin: only skin and light
    ground(e, r, c, hind); veins(e, r, 'ink', 0.36, 0.0046, [0.24, 0.36, 0.48, 0.57, 0.66, 0.75, 0.83, 0.91]); e.area(field(r, 0.3, 0.72, 0.2, 0.4, 7), c.pale, { alpha: 0.9, blur: 0.01 }); if (!hind) e.stroke(r.line(0.02, 0, 0.6), c.deep, { wide: [0.012, 0.006, 0], alpha: 0.7 })
  },
  (e, r, c, hind) => { // canary thorn: a leaf in autumn
    ground(e, r, c, hind); e.area(field(r, 0.72, 1.05, -0.05, 1.12, 4, 0.02), c.shade, { alpha: 0.7, round: false }); veins(e, r, 'ink', 0.26, 0.004)
    const brown = C('#9a4d26'); if (!hind) e.stroke([r.at(0.36, 0.02), r.at(0.4, 0.4), r.at(0.33, 0.75), r.at(0.24, 1)], brown, { wide: [0.012, 0.008, 0.007, 0.004], seed: 4 }); e.stroke([r.at(0.76, 0.02), r.at(0.72, 0.4), r.at(0.62, 0.75), r.at(0.5, 1)], brown, { wide: [0.013, 0.007, 0.008, 0.004], seed: 6, alpha: hind ? 0.6 : 1 }); drop(e, r.at(0.52, 0.34), 0.0085, 9); fringe(e, r, 0.4, 1, brown, null, 0, 0.045)
    const rnd = hand(17); for (let i = 0; i < 22; i++) e.spot(r.at(0.15 + rnd() * 0.8, 0.1 + rnd() * 0.85), [0.0034, 0.0028], brown, { alpha: 0.6 })
  },
  (e, r, c, hind) => { // blue underwing: the bark of a tree, and under it a piece of evening sky
    if (hind) {
      const black = C('#211c38'), blue = C('#a9ccff'), white = C('#eef2ff'); e.area(field(r, -0.05, 1.05, -0.1, 1.15, 2), black, { round: false }); e.spot(r.at(0.05, 0.6), [0.1, 0.1], C('#4c4568'), { alpha: 0.9, blur: 0.02 })
      const band = (d: number): V2[] => [[0.97, 0.1], [0.86, 0.36], [0.72, 0.52], [0.54, 0.6], [0.34, 0.6], [0.16, 0.62]].map(([t, v]) => r.at(t!, v! + d * (t! > 0.9 ? 0.4 : 1))); e.area([...band(-0.115), ...band(0.115).reverse()], blue); e.area([...band(-0.07).slice(1, 5), ...band(0.01).slice(1, 5).reverse()], C('#dbe9ff'), { alpha: 0.8 }); veins(e, r, 'ink', 0.42, 0.0045); fringe(e, r, 0.12, 0.99, white, black, 0, 0.085); return
    }
    ground(e, r, c); const dark = C('#3f3a5e'), pale = C('#a9a6c4'); for (const [t, w, d, n, k] of [[0.16, 0.008, 0.014, 3, 1], [0.3, 0.012, 0.018, 4, 2], [0.62, 0.014, 0.026, 6, 3], [0.7, 0.008, 0.026, 6, 4], [0.86, 0.009, 0.016, 7, 5]] as const) zigzag(e, r, t, dark, w, d, n, 0.95, k); zigzag(e, r, 0.66, pale, 0.012, 0.026, 6, 0.9, 3); zigzag(e, r, 0.335, pale, 0.009, 0.018, 4, 0.8, 2)
    e.spot(r.at(0.5, 0.34), [0.024, 0.017], dark, { turn: 40 }); e.spot(r.at(0.5, 0.34), [0.013, 0.008], pale, { turn: 40 }); veins(e, r, 'ink', 0.24, 0.0035); fringe(e, r, 0.44, 1, pale, dark, 9, 0.05)
  },
  (e, r, c, hind) => { // gothic: a church window by night. The net of its veins is what it swallowed
    ground(e, r, c, hind); const lead = C('#ffe1a0'), glow = C('#8a6a78'); if (hind) { veins(e, r, 'ink', 0.4, 0.004); e.area(field(r, 0.75, 1.05, 0, 1.1, 4), c.shade, { alpha: 0.8 }); e.stroke([r.at(0.93, 0.1), r.at(0.8, 0.62), r.at(0.55, 0.8), r.at(0.25, 0.8)], lead, { wide: [0.004, 0.008, 0.006, 0], alpha: 0.95 }); return }
    e.area(field(r, 0.36, 0.56, 0.22, 0.62, 4), c.deep, { alpha: 0.9 }); veins(e, r, glow, 0.6, 0.015); veins(e, r, lead, 1, 0.0062); for (const [t, w] of [[0.3, 0.007], [0.68, 0.0085], [0.88, 0.007]] as const) e.stroke([0, 0.2, 0.42, 0.62, 0.82, 1].map((v, i) => r.at(t - 0.13 * v * v + (i % 2 ? 0.018 : -0.006), v)), lead, { wide: [w, w * 0.8, w], seed: Math.round(t * 50) })
    e.stroke([[0.34, 0.02], [0.45, -0.03]].map(([t]) => r.at(t!, 0.42)), lead, { wide: [0.004, 0.004] }); for (const t of [0.24, 0.45]) { const [x, y] = r.at(t, 0.42), o: V2[] = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [x + Math.cos(a) * 0.021, y + Math.sin(a) * 0.015] }); e.stroke([...o, o[0]!], lead, { wide: [0.0055, 0.007, 0.0055] }) }
  },
  (e, r, c, hind) => { // silver y: every wing carries one shining letter
    ground(e, r, c, hind); if (hind) { e.area(field(r, 0.55, 1.05, 0, 1.1, 6), c.deep, { alpha: 0.7, blur: 0.02 }); veins(e, r, 'ink', 0.4, 0.004); fringe(e, r, 0.12, 1, C('#b59a9a'), c.deep, 10, 0.07); return }
    e.area(field(r, 0.28, 0.62, 0.3, 1.05, 4, 0.02), c.deep, { alpha: 0.85 }); zigzag(e, r, 0.26, c.pale, 0.008, 0.014, 4, 0.9, 2); zigzag(e, r, 0.68, c.pale, 0.01, 0.022, 6, 0.9, 3); zigzag(e, r, 0.86, c.deep, 0.008, 0.016, 7, 0.9, 5); veins(e, r, 'ink', 0.22, 0.0035)
    const [x, y] = r.at(0.47, 0.6), s = 0.034, white = C('#f6f7ff'), to = (l: V2[]): V2[] => l.map(([a, b]) => [x + a * s, y + b * s]); for (const [k, w] of [[c.deep, 0.024], [white, 0.0125]] as const) { e.stroke(to([[-1.05, 1.05], [-0.5, 0.3], [0, -0.1]]), k, { wide: [w, w * 0.8, w * 0.8] }); e.stroke(to([[1.0, 1.1], [0.45, 0.35], [-0.25, -0.7], [-0.8, -1.2]]), k, { wide: [w, w * 0.85, w * 0.8, w * 0.5] }) } fringe(e, r, 0.5, 1, c.pale, c.deep, 8, 0.05)
  },
  (e, r, c, hind) => { // figure of eight
    ground(e, r, c, hind); if (hind) { e.spot(r.at(0.5, 0.5), [0.02, 0.016], c.deep); veins(e, r, 'ink', 0.4, 0.004); fringe(e, r, 0.12, 1, C('#a598b8'), c.deep, 9, 0.07); return }
    e.area(field(r, 0.3, 0.72, 0.12, 0.9, 4, 0.02), c.deep, { alpha: 0.8 }); zigzag(e, r, 0.24, c.pale, 0.008, 0.014, 4, 0.9, 2); zigzag(e, r, 0.78, c.pale, 0.01, 0.018, 6, 0.9, 3); veins(e, r, 'ink', 0.22, 0.0035)
    const pale = C('#fff0b4'); for (const [t, v, big] of [[0.36, 0.3, 1], [0.58, 0.44, 1.1]] as const) for (const d of [-1, 1]) { const [x, y] = r.at(t, v), cx = x + 0.004 * d, cy = y + d * 0.0195 * big, o: V2[] = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [cx + Math.cos(a) * 0.0185 * big, cy + Math.sin(a) * 0.0185 * big] }); e.stroke([...o, o[0]!], c.deep, { wide: [0.019, 0.019] }); e.stroke([...o, o[0]!, o[1]!], pale, { wide: [0.0095, 0.011, 0.0095], seed: d + 3 }) }
    fringe(e, r, 0.5, 1, c.pale, c.deep, 8, 0.05)
  },
]

export function mothSheet(): Easel {
  const e = new Easel(...SHEET)
  KINDS.forEach((k: Kind, i) => {
    const [cx, cy] = card(i), c = COATS[i]!, on = (name: keyof typeof PARTS, base: string, work: () => void) => { const q = PARTS[name]; e.on({ at: [cx + q.at[0], cy + q.at[1]], from: q.from, k: DOTS, size: q.size }, base, work) }
    on('fore', c.wing, () => WINGS[i]!(e, wingOf(k.fore), c, false)); on('hind', i === 3 ? C('#211c38') : c.wing, () => WINGS[i]!(e, wingOf(k.hind), c, true)); on('body', c.fur, () => body(e, c, i === 0 ? null : null, i === 0)); on('tuft', c.fur, () => tuft(e, c))
  })
  return e
}
