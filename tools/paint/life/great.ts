// Paints the Great Moths, one sheet each. Run from dev/moth.html?great=<gate>, window.sheet(). Same easel and brushes as the small ones (moth.ts).
// First comes the real moth, the way it looks pinned beside our picture. Then what it ate, as its pattern: rows of dots with one missing, coins with a bite out of them, stitches that come loose.
import { mix, type V2 } from '../../../src/world/life/flesh'
import { BIG, GREATS, type Great } from '../../../src/world/life/moth/great'
import { onWing, type Wing } from '../../../src/world/life/moth/kinds'
import { Easel, hand, round, underLamp as C } from './easel'

const TAU = Math.PI * 2, ROOT: V2 = [0.01, -0.012]
interface Coat { wing: string; pale: string; shade: string; deep: string; fur: string; furPale: string; furDeep: string; belly: string; bellyDeep: string; rings: string }
const coat = (c: Coat): Coat => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, C(v)])) as unknown as Coat

class Skin {
  constructor(readonly e: Easel, readonly w: Wing, readonly hind: boolean) {}
  at(t: number, v: number): V2 { return onWing(this.w, t, v) }
  line(v: number, a = 0, b = 1, n = 22): V2[] { return Array.from({ length: n + 1 }, (_, i) => this.at(mix(a, b, i / n), v)) }
  across(t: number, a = 0, b = 1, n = 9): V2[] { return Array.from({ length: n + 1 }, (_, i) => this.at(t, mix(a, b, i / n))) }
  /** the hem, from a on its back edge round the tip and up the front edge to b, pulled in towards the shoulder: 1 = on the hem */
  hem(k: number, a = 0.04, b = 0.72, n = 34): V2[] { const m = Math.round(n * 0.74); return Array.from({ length: n + 1 }, (_, i): V2 => { const [x, y] = i <= m ? this.at(mix(a, 1, i / m), 1) : this.at(mix(1, b, (i - m) / (n - m)), 0); return [mix(ROOT[0], x, k), mix(ROOT[1], y, k)] }) }
  /** a band that runs along the hem */
  band(k0: number, k1: number, colour: string, o: { alpha?: number; blur?: number; a?: number; b?: number; wave?: [number, number, number] } = {}): void { const [d, n, p] = o.wave ?? [0, 0, 0], wavy = (l: V2[], z: number): V2[] => l.map(([x, y], i) => { const f = 1 + d * Math.sin((i / l.length) * n * TAU + p + z); return [mix(ROOT[0], x, f), mix(ROOT[1], y, f)] }); this.e.area([...wavy(this.hem(k0, o.a, o.b), 0), ...wavy(this.hem(k1, o.a, o.b), 0.5).reverse()], colour, { round: false, alpha: o.alpha ?? 1, blur: o.blur ?? 0 }) }
  /** one line along the hem, wavy or in little arches */
  seam(k: number, colour: string, wide: number[], o: { alpha?: number; a?: number; b?: number; deep?: number; many?: number; seed?: number } = {}): void { const l = this.hem(k, o.a, o.b, o.many ? o.many * 4 : 34), n = l.length; this.e.stroke(l.map(([x, y], i): V2 => { const f = 1 + (o.many ? (o.deep ?? 0.02) * (Math.abs(Math.sin((i / (n - 1)) * o.many * Math.PI)) - 0.4) : 0); return [mix(ROOT[0], x, f), mix(ROOT[1], y, f)] }), colour, { wide, alpha: o.alpha ?? 1, seed: o.seed ?? 1 }) }
  veins(colour: string, alpha: number, wide: number, many = [0.28, 0.4, 0.51, 0.61, 0.7, 0.79, 0.87, 0.94]): void {
    const { e } = this, cell = 0.44
    e.stroke(this.line(0.06, 0, 0.97), colour, { wide: [wide * 2.2, wide * 1.7, wide], alpha })
    for (const v of [0.22, 0.6]) e.stroke([this.at(0.02, 0.4), this.at(0.2, mix(0.42, v, 0.7)), this.at(cell, v)], colour, { wide: [wide * 1.7, wide * 1.3, wide], alpha, seed: 3 })
    e.stroke([this.at(cell, 0.22), this.at(cell + 0.03, 0.42), this.at(cell, 0.6)], colour, { wide: [wide, wide * 0.7, wide], alpha, seed: 4 })
    many.forEach((t, i) => { const inner = t < cell, k = mix(0.6, 0.22, (t - cell) / (1 - cell)), a = inner ? this.at(0.05, 0.62) : this.at(cell + 0.01, k), m = inner ? this.at(t * 0.72, 0.78) : this.at(mix(cell, t, 0.62), mix(k, 1, 0.5)); e.stroke([a, m, this.at(t, 1.02)], colour, { wide: [wide, wide * 0.85, wide * 1.1], alpha, seed: 5 + i }) })
  }
  /** soft short hairs that lie the way the scales do, from the shoulder out */
  down(colour: string, count: number, from: number, to: number, long: number, wide: number, alpha: number, seed = 1): void { const rnd = hand(seed * 191 + (this.hind ? 7 : 0)); for (let i = 0; i < count; i++) { const [x, y] = this.at(mix(from, to, rnd()), rnd()), d = Math.hypot(x - ROOT[0], y - ROOT[1]) || 1, l = long * (0.6 + rnd() * 0.8); this.e.stroke([[x, y], [x + ((x - ROOT[0]) / d) * l * 0.5, y + ((y - ROOT[1]) / d) * l * 0.5 - 0.001], [x + ((x - ROOT[0]) / d) * l, y + ((y - ROOT[1]) / d) * l]], colour, { wide: [0, wide, 0], alpha, seed: i + 1 }) } }
  ground(c: Coat): void {
    const { e } = this; e.area(this.hem(1.05, 0, 0), c.wing, { round: false }); this.band(0.66, 1.06, c.shade, { alpha: 0.5, blur: 0.022 }); e.area([...this.line(0.12, 0.14, 0.82), ...this.line(0.5, 0.14, 0.82).reverse()], c.pale, { alpha: 0.75, blur: 0.02 })
    e.spot(this.at(0.03, 0.5), [0.1, 0.1], c.deep, { alpha: 0.85, blur: 0.028 }); this.down(c.furDeep, 42, 0, 0.24, 0.05, 0.007, 0.6, 1); this.down(c.furPale, 26, 0, 0.17, 0.045, 0.006, 0.7, 2)
  }
  fringe(pale: string, dark: string, count: number, long = 0.03): void { const l = this.hem(1.01, 0.04, 0.95, count * 2), i1 = this.hem(1 - long, 0.04, 0.95, count * 2); this.e.area([...l, ...[...i1].reverse()], pale, { round: false, alpha: 0.95 }); for (let i = 0; i + 1 < l.length; i += 2) this.e.area([i1[i]!, i1[i + 1]!, l[i + 1]!, l[i]!], dark, { round: false, alpha: 0.95 }) }
}
const disc = ([x, y]: V2, r: number, n = 26, squash = 1, turn = 0): V2[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + turn; return [x + Math.cos(a) * r, y + Math.sin(a) * r * squash] })
/** An eye on a wing: rings from outside in, [how big, colour]. The hole in the middle and the light in it are drawn by the game, because they look at us */
function eye(e: Easel, [x, y, r]: [number, number, number], rings: [number, string][], line = 0.0042): void { for (const [k, c] of rings) { e.area(disc([x, y], r * k, 34), c, { round: false }); if (line) { const o = disc([x, y], r * k, 34); e.stroke([...o, o[0]!, o[1]!], 'ink', { wide: [line, line * 1.3, line], seed: Math.round(k * 9) }) } } const rnd = hand(Math.round(x * 999)); for (let i = 0; i < 30; i++) { const a = (i / 30) * TAU + rnd() * 0.1; e.stroke([[x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5], [x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.76]], 'ink', { wide: [0.0032, 0.0008], alpha: 0.45, seed: i }) } }

/** the strip round the body: x along it, y 0 the back .. .07 the belly. The fur takes its colours from here too */
function body(e: Easel, c: Coat, o: { rings?: number; collar?: string; line?: string; skull?: string } = {}): void {
  const n = o.rings ?? 7; e.area([[-0.32, -0.01], [-0.02, -0.01], [-0.02, 0.08], [-0.32, 0.08]], c.belly, { round: false })
  for (let i = 0; i < n; i++) { const x = -0.285 + (i * 0.26) / n; e.area([[x, -0.01], [x + 0.115 / n, -0.01], [x + 0.13 / n, 0.08], [x + 0.01 / n, 0.08]], c.rings, { round: false }) }
  if (o.line) e.area([[-0.29, -0.01], [-0.03, -0.01], [-0.03, 0.007], [-0.29, 0.005]], o.line, { round: false })
  e.area([[-0.03, -0.01], [0.17, -0.01], [0.17, 0.08], [-0.03, 0.08]], c.fur, { round: false }); e.area([[-0.03, 0.05], [0.17, 0.045], [0.17, 0.08], [-0.03, 0.08]], c.furDeep, { round: false, alpha: 0.8, blur: 0.006 })
  e.area([[-0.035, -0.01], [-0.01, -0.01], [-0.004, 0.08], [-0.03, 0.08]], c.furDeep, { round: false, alpha: 0.85 }); e.area([[0.028, -0.01], [0.05, -0.01], [0.044, 0.08], [0.022, 0.08]], c.furPale, { round: false, alpha: 0.9 })
  if (o.collar) e.area([[0.064, -0.01], [0.086, -0.01], [0.082, 0.08], [0.06, 0.08]], C(o.collar), { round: false })
  if (o.skull) { // half of it, the other half is the same: a round head, one eye hole, a jaw with teeth
    const s = C(o.skull); e.area([[-0.022, -0.01], [-0.02, 0.013], [0.002, 0.018], [0.012, 0.03], [0.036, 0.031], [0.052, 0.018], [0.056, -0.01]], s); e.area([[0.012, 0.007], [0.012, 0.022], [0.026, 0.023], [0.028, 0.009]], C('#1a1424')); e.area([[-0.004, -0.004], [-0.004, 0.005], [0.006, 0.003], [0.006, -0.004]], C('#1a1424')); for (const y of [0.0045, 0.0105]) e.stroke([[-0.02, y], [-0.007, y]], C('#1a1424'), { wide: [0.0022, 0.0022] })
  }
}
function tuft(e: Easel, c: Coat): void { e.area([[0, 0], [0.14, 0], [0.14, 0.1], [0.1, 0.07], [0.07, 0.11], [0.035, 0.06], [0, 0.09]], c.furDeep, { round: false, alpha: 0.55, blur: 0.01 }); e.area([[0.02, 0.31], [0.12, 0.31], [0.115, 0.2], [0.085, 0.155], [0.07, 0.19], [0.045, 0.15], [0.025, 0.2]], c.furPale, { round: false }) }

interface Paint { coat: Coat; body?: Parameters<typeof body>[2]; wing(s: Skin, c: Coat, g: Great): void }
const star = ([x, y]: V2, r: number): V2[] => Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU + 0.4, k = i % 2 ? 0.36 : 1; return [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k] })

const PAINTS: Record<string, Paint> = {
  'saltwick-1': { // The Hush. Pale green like the moon through a leaf, a dark red front edge, and every eye is a mouth sewn shut with stars
    coat: coat({ wing: '#a7dba4', pale: '#dcf6c9', shade: '#6fae92', deep: '#3d6f6b', fur: '#f4f2e4', furPale: '#ffffff', furDeep: '#bcc2ad', belly: '#efecd9', bellyDeep: '#b6b6a0', rings: '#d2d3ba' }), body: { rings: 6, collar: '#8a3a58' },
    wing(s, c, g) {
      const { e } = s, wine = C('#7d2e50'), rose = C('#d9789a'), gold = C('#ffd67a'), white = C('#ffffff'); s.ground(c); if (s.hind) { e.area([[0.09, -0.3], [0.2, -0.28], [0.21, -0.5], [0.09, -0.5]], c.pale, { alpha: 0.7, blur: 0.02 }); e.stroke([[0.12, -0.2], [0.135, -0.3], [0.139, -0.39], [0.152, -0.475]], c.shade, { wide: [0.004, 0.02, 0.014, 0.004], alpha: 0.85 }) }
      s.veins('ink', 0.34, 0.0036); s.veins(c.shade, 0.75, 0.0052)
      if (!s.hind) { e.stroke(s.line(0.035, 0, 1), wine, { wide: [0.034, 0.03, 0.024, 0.016, 0.006] }); e.stroke(s.line(0.012, 0, 0.9), rose, { wide: [0.007, 0.008, 0.004], alpha: 0.9 }); s.seam(0.9, c.shade, [0.004, 0.008, 0.004], { many: 9, deep: 0.02, b: 0.96 }) } else s.seam(0.86, c.shade, [0.003, 0.007, 0.003], { a: 0.2, b: 0.35, many: 8, deep: 0.02 })
      const at = s.hind ? g.eyes.hind : g.eyes.fore, [x, y, r] = at; if (!s.hind) e.stroke([[x - 0.004, y + r], [x - 0.012, y + r * 1.9], s.at(0.5, 0.06)], wine, { wide: [0.01, 0.006, 0.008] })
      eye(e, at, [[1.42, wine], [1.2, gold], [1, c.pale], [0.84, C('#e8895a')]])
      // the thread: stitches across the lids, a star at the end of each
      for (let i = 0; i < 7; i++) { const a = -0.55 + (i / 6) * 1.1, u = Math.sin(a) * r * 2.1, k = i % 2 ? 1 : 1.25; e.stroke([[x + u, y + r * 1.75 * k * Math.cos(a)], [x + u * 0.94, y + r * 1.2 * Math.cos(a)]], white, { wide: [0.0042, 0.0042], seed: i }); e.stroke([[x + u, y - r * 1.75 * k * Math.cos(a)], [x + u * 0.94, y - r * 1.2 * Math.cos(a)]], white, { wide: [0.0042, 0.0042], seed: i + 9 }); for (const d of [1, -1]) e.area(star([x + u, y + d * r * 1.8 * k * Math.cos(a)], 0.0098), white, { round: false }) }
    } },
  'saltwick-2': { // The Miscount. White, with rings in rows. In every row one is missing, and only a faint print of it is left
    coat: coat({ wing: '#eeece2', pale: '#ffffff', shade: '#c3cbd6', deep: '#6b7898', fur: '#f5f4ec', furPale: '#ffffff', furDeep: '#a9b2c4', belly: '#2d3566', bellyDeep: '#1b2044', rings: '#f08a34' }), body: { rings: 7, line: C('#27305f') },
    wing(s, c, g) {
      const { e } = s, black = C('#1b1d38'), blue = C('#3f5bb8'), at = s.hind ? g.eyes.hind : g.eyes.fore; s.ground(c); s.veins('ink', 0.3, 0.0034)
      const rows = s.hind ? [0.93, 0.76, 0.58] : [0.94, 0.81, 0.67, 0.52, 0.36], rnd = hand(s.hind ? 71 : 23)
      rows.forEach((k, j) => { const n = Math.round((s.hind ? 10 : 12) * k + 1), l = s.hem(k, s.hind ? 0.1 : 0.1, s.hind ? 0.4 : 0.5, n * 4), gone = 3 + ((j * 2) % 4), size = (s.hind ? 0.0125 : 0.0145) * (0.72 + 0.42 * k)
        for (let i = 0; i < n; i++) { const p = l[i * 4 + 2]!, d = Math.hypot(p[0] - at[0], p[1] - at[1]); if (d < at[2] * 1.5 + size) continue
          if (i === gone) { const o = disc(p, size, 20); for (let q = 0; q < 20; q += 5) e.stroke([o[q]!, o[q + 1]!, o[q + 2]!], c.shade, { wide: [0.0028, 0.0028] }); continue }
          const r = size * (0.92 + rnd() * 0.2); e.area(disc(p, r, 20, 0.94, rnd()), black); e.area(disc([p[0] - r * 0.06, p[1] + r * 0.04], r * 0.52, 16), i % 3 ? c.wing : blue) } })
      if (!s.hind) for (let i = 0; i < 9; i++) e.area(disc(s.at(0.1 + i * 0.095, 0.045), 0.0098, 12, 0.7), black); s.fringe(c.pale, black, 13, 0.024); eye(e, at, [[1.34, black], [1.12, c.pale], [0.96, blue], [0.72, C('#a9d6ff')]])
    } },
  'saltwick-3': { // The Haggler. Yellow with purple shoulders and a purple hem, and gold coins all over. Every one has a bite out of it
    coat: coat({ wing: '#e9ae36', pale: '#ffd56a', shade: '#b8703a', deep: '#5e2f4a', fur: '#e6b047', furPale: '#ffe08a', furDeep: '#8a4c3c', belly: '#e9b24a', bellyDeep: '#a4623a', rings: '#7c3f58' }), body: { rings: 7, collar: '#7c3f58' },
    wing(s, c, g) {
      const { e } = s, plum = C('#74395a'), dark = C('#4a2344'), rim = C('#8a4a22'), coin = C('#ffd24f'), shine = C('#fff0b0'), at = s.hind ? g.eyes.hind : g.eyes.fore, rnd = hand(s.hind ? 5 : 9); s.ground(c)
      if (!s.hind) { e.area([...s.line(-0.02, 0, 0.34), ...s.across(0.34, 0, 0.5), ...s.line(0.5, 0.1, 0.34).reverse(), ...s.line(1.05, 0, 0.2).reverse()], plum, { alpha: 0.95 }); e.area([...s.line(-0.02, 0, 0.2), ...s.line(1.05, 0, 0.12).reverse()], dark, { alpha: 0.8, blur: 0.008 }) } else e.spot(s.at(0.06, 0.5), [0.09, 0.09], plum, { alpha: 0.85, blur: 0.012 })
      s.band(0.84, 1.05, plum, { wave: [0.018, 5, s.hind ? 2 : 0], a: 0.06, b: s.hind ? 0.5 : 0.8 }); s.band(0.78, 0.805, plum, { wave: [0.018, 5, s.hind ? 2 : 0], a: 0.06, b: s.hind ? 0.5 : 0.8 }); s.veins('ink', 0.3, 0.0036)
      for (let i = 0; i < 40; i++) e.spot(s.at(0.2 + rnd() * 0.7, 0.05 + rnd() * 0.85), [0.0026 + rnd() * 0.002, 0.0024], plum, { alpha: 0.65 })
      const coins: [number, number, number][] = s.hind ? [[0.3, 0.86, 0.02], [0.5, 0.93, 0.018], [0.68, 0.86, 0.019], [0.86, 0.66, 0.017], [0.3, 0.42, 0.016]] : [[0.18, 0.3, 0.017], [0.2, 0.78, 0.018], [0.37, 0.88, 0.021], [0.36, 0.16, 0.016], [0.56, 0.9, 0.021], [0.72, 0.84, 0.019], [0.86, 0.62, 0.018], [0.76, 0.12, 0.016], [0.4, 0.52, 0.017]]
      for (const [t, v, r] of coins) { const [x, y] = s.at(t, v); if (Math.hypot(x - at[0], y - at[1]) < at[2] * 1.4 + r) continue; const a0 = rnd() * TAU, bite = 0.78, l = Array.from({ length: 30 }, (_, i): V2 => { const a = a0 + bite / 2 + (i / 29) * (TAU - bite); return [x + Math.cos(a) * r, y + Math.sin(a) * r] }), teeth = Array.from({ length: 7 }, (_, i): V2 => { const a = a0 - bite / 2 + (1 - i / 6) * bite - bite * 0.0, d = r * (i % 2 ? 0.52 : 0.68); return [x + Math.cos(a) * d, y + Math.sin(a) * d] }).reverse()
        const cut = [...l, ...teeth]; e.area(cut.map(([p, q]): V2 => [p + 0.003, q - 0.0042]), rim, { round: false, over: true }); e.area(cut, coin, { round: false, over: true }); e.stroke([...cut, cut[0]!], 'ink', { wide: [0.0034, 0.0034], cut: true }); const inner = l.slice(3, 27).map(([p, q]): V2 => [x + (p - x) * 0.72, y + (q - y) * 0.72]); e.stroke(inner, rim, { wide: [0.0022, 0.0032, 0.0022], alpha: 0.9 }); e.stroke(l.slice(8, 15).map(([p, q]): V2 => [x + (p - x) * 0.86, y + (q - y) * 0.86]), shine, { wide: [0, 0.0036, 0] }) }
      eye(e, at, [[1.36, dark], [1.16, coin], [0.98, plum], [0.78, C('#ffb52e')]])
    } },
  'saltwick-4': { // The Unraveller. Sewn, line beside line, in pale thread. Towards the hem the stitches get longer and looser, and one thread trails off
    coat: coat({ wing: '#9a765c', pale: '#c9a883', shade: '#5a4048', deep: '#2f2231', fur: '#6d4f4c', furPale: '#c7a27e', furDeep: '#35252f', belly: '#54393d', bellyDeep: '#2c1f2a', rings: '#d08a4a' }), body: { rings: 8, collar: '#c98a4c' },
    wing(s, c, g) {
      const { e } = s, dark = C('#33232f'), thread = C('#ffeccb'), gold = C('#ffc96a'), at = s.hind ? g.eyes.hind : g.eyes.fore; s.ground(c)
      for (let j = 0; j < (s.hind ? 7 : 9); j++) { const k = (s.hind ? 0.62 : 0.54) + j * (s.hind ? 0.056 : 0.051); s.seam(k, dark, [0.005, 0.0085, 0.005], { many: 11 + j, deep: 0.024, a: 0.05, b: s.hind ? 0.3 : 0.62, seed: j + 1 }) }
      if (s.hind) { e.area(s.hem(0.56, 0.02, 0.1), dark, { round: false, alpha: 0.95 }); s.seam(0.585, thread, [0.004, 0.008, 0.004], { a: 0.02, b: 0.2, many: 9, deep: 0.02 }) } else { s.band(0.3, 0.5, dark, { alpha: 0.95, wave: [0.05, 4, 1], b: 0.5 }); s.band(0.18, 0.3, c.pale, { alpha: 0.8, wave: [0.04, 3, 0], b: 0.5 }); s.seam(0.515, thread, [0.004, 0.007, 0.004], { many: 8, deep: 0.03, b: 0.5 }) }
      s.veins('ink', 0.32, 0.0036)
      // running stitches: short and tight inside, long and crooked outside, some have come out
      const rnd = hand(s.hind ? 13 : 31); for (const [k, step, loose] of (s.hind ? [[0.655, 3, 0], [0.765, 4, 0.004], [0.88, 5, 0.01]] : [[0.4, 3, 0], [0.625, 3, 0.002], [0.74, 4, 0.006], [0.86, 5, 0.012]]) as [number, number, number][]) { const l = round(s.hem(k, 0.06, s.hind ? 0.3 : 0.6, 40), 3); for (let i = 2; i + step < l.length; i += step * 2) { if (loose > 0.005 && rnd() < 0.24) continue; const a = l[i]!, b = l[i + step]!, w = (): number => (rnd() - 0.5) * loose * 2; e.stroke([[a[0] + w(), a[1] + w()], [(a[0] + b[0]) / 2 + w(), (a[1] + b[1]) / 2 + w()], [b[0] + w(), b[1] + w()]], loose > 0.009 ? gold : thread, { wide: [0.0026, 0.0052, 0.0026], seed: i }) } }
      const t0 = s.at(s.hind ? 0.62 : 0.66, 0.9); e.stroke([t0, [t0[0] - 0.02, t0[1] + 0.03], [t0[0] + 0.012, t0[1] + 0.046], [t0[0] + 0.02, t0[1] + 0.012], [t0[0] - 0.004, t0[1] - 0.012], [t0[0] + 0.03, t0[1] - 0.05]], gold, { wide: [0.005, 0.0055, 0.005, 0.005, 0.004, 0.002] })
      eye(e, at, [[1.5, dark], [1.3, c.pale], [1.12, dark], [0.94, C('#e9a04e')], [0.7, C('#ffcf7a')]])
    } },
  'saltwick-5': { // The Smudge. Somebody spilled ink on cream and folded it in the middle, before you could read it
    coat: coat({ wing: '#f3e6cb', pale: '#fff7e4', shade: '#d9bd97', deep: '#5a3228', fur: '#5a3126', furPale: '#a8674a', furDeep: '#331a1c', belly: '#d8512a', bellyDeep: '#8f2f22', rings: '#231a35' }), body: { rings: 6, collar: '#e0532c' },
    wing(s, c, g) {
      const { e } = s, brown = C('#4f2b24'), ink = C('#1c1c40'), at = s.hind ? g.eyes.hind : g.eyes.fore, rnd = hand(s.hind ? 3 : 17)
      const blot = ([x, y]: V2, r: number, colour: string, arms = 9): void => { const l = Array.from({ length: arms * 2 }, (_, i): V2 => { const a = (i / (arms * 2)) * TAU, d = r * (i % 2 ? 1.0 + rnd() * 0.42 : 0.74 + rnd() * 0.16); return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.86] }); e.area(l, colour); for (let i = 0; i < 5; i++) { const a = rnd() * TAU, d = r * (1.35 + rnd() * 0.6), q = r * (0.07 + rnd() * 0.12); e.spot([x + Math.cos(a) * d, y + Math.sin(a) * d], [q, q * 0.9], colour) } }
      if (s.hind) { // hot orange, with wet blue-black blots
        const fire = C('#ea5f28'), pale = C('#ff9a4a'), black = C('#17142c'); e.area(s.hem(1.05, 0, 0), fire, { round: false }); s.band(0.6, 1.05, C('#c9431f'), { alpha: 0.5, blur: 0.02 }); e.area([...s.line(0.15, 0.2, 0.8), ...s.line(0.5, 0.2, 0.8).reverse()], pale, { alpha: 0.7, blur: 0.02 }); e.spot(s.at(0.03, 0.5), [0.07, 0.08], C('#6d241f'), { alpha: 0.9, blur: 0.02 }); s.down(brown, 30, 0, 0.2, 0.05, 0.006, 0.6); s.veins('ink', 0.32, 0.0036)
        for (const [t, v, r] of [[0.3, 0.86, 0.024], [0.55, 0.9, 0.024], [0.78, 0.8, 0.022], [0.93, 0.46, 0.018]] as const) { const p = s.at(t, v); blot(p, r, black); e.spot([p[0] - r * 0.2, p[1] + r * 0.2], [r * 0.5, r * 0.42], C('#3c51a8')); e.spot([p[0] - r * 0.35, p[1] + r * 0.38], [r * 0.13, r * 0.1], C('#bcd0ff')) } eye(e, at, [[1.3, black], [1.06, C('#3c51a8')], [0.84, C('#ff8f3a')]]); return
      }
      s.ground(c); s.veins('ink', 0.26, 0.0034)
      // the giraffe: big brown islands with cream rivers between them, their shores run like wet ink
      const lands: V2[][] = [[[0.0, 0.0], [0.17, 0.0], [0.19, 0.34], [0.1, 0.5], [0, 0.4]], [[0.0, 0.62], [0.12, 0.66], [0.2, 0.5], [0.27, 0.72], [0.24, 1.05], [0, 1.05]], [[0.24, -0.02], [0.4, -0.02], [0.39, 0.2], [0.29, 0.34]], [[0.34, 0.5], [0.44, 0.34], [0.5, 0.62], [0.47, 1.05], [0.33, 1.05]], [[0.47, -0.02], [0.64, -0.02], [0.61, 0.24], [0.5, 0.26]], [[0.56, 0.86], [0.62, 0.7], [0.72, 0.78], [0.7, 1.05], [0.56, 1.05]], [[0.72, -0.02], [0.86, -0.02], [0.84, 0.3], [0.74, 0.42], [0.69, 0.2]], [[0.79, 0.66], [0.87, 0.46], [0.95, 0.7], [0.9, 1.05], [0.79, 1.05]], [[0.92, 0.0], [1.0, 0.0], [1.0, 0.5], [0.94, 0.4]]]
      for (const [i, l] of lands.entries()) { const p = l.map(([t, v]) => s.at(t, v)); e.area(p, brown); if (i % 2) e.area(p.map(([x, y]): V2 => { const m = p.reduce((a, q) => [a[0] + q[0] / p.length, a[1] + q[1] / p.length], [0, 0]); return [mix(m[0]!, x, 0.62), mix(m[1]!, y, 0.62) - 0.003] }), C('#6d3d2e'), { alpha: 0.7 }) }
      for (const [t, v, r] of [[0.3, 0.44, 0.012], [0.53, 0.44, 0.01], [0.67, 0.55, 0.013], [0.9, 0.38, 0.009]] as const) blot(s.at(t, v), r, ink, 7)
      eye(e, at, [[1.46, brown], [1.2, c.pale], [1, ink], [0.8, C('#ff8a3c')]])
    } },
  'saltwick-6': { // The Wrecker. Black water, broken masts leaning in, a torn sail at each tip, and a storm-yellow wing under it. The skull on its back is the real moth's
    coat: coat({ wing: '#3a3148', pale: '#5b4c66', shade: '#231d33', deep: '#15111f', fur: '#33293c', furPale: '#8d6f5c', furDeep: '#17121f', belly: '#e2a93a', bellyDeep: '#9c6426', rings: '#1c1626' }), body: { rings: 7, line: C('#5b7ab8'), skull: '#f2dfb4' },
    wing(s, c, g) {
      const { e } = s, pale = C('#e6cfa2'), sail = C('#f0e2c2'), rust = C('#a4552f'), at = s.hind ? g.eyes.hind : g.eyes.fore
      if (s.hind) { const y = C('#e8ad36'), black = C('#1b1526'); e.area(s.hem(1.05, 0, 0), y, { round: false }); e.area([...s.line(0.1, 0.1, 0.8), ...s.line(0.5, 0.1, 0.8).reverse()], C('#ffd368'), { alpha: 0.75, blur: 0.018 }); e.spot(s.at(0.03, 0.4), [0.055, 0.07], black, { alpha: 0.9, blur: 0.016 }); s.down(c.furDeep, 26, 0, 0.2, 0.05, 0.006, 0.7); s.veins('ink', 0.4, 0.004); s.band(0.83, 0.95, black, { wave: [0.03, 6, 0], a: 0.05, b: 0.35 }); s.band(0.58, 0.655, black, { wave: [0.035, 5, 2], a: 0.05, b: 0.35 }); eye(e, at, [[1.3, black], [1.08, pale], [0.9, C('#c8d95a')]]); return }
      s.ground(c); s.band(0.5, 0.62, rust, { alpha: 0.55, wave: [0.03, 5, 1], blur: 0.006 }); s.veins('ink', 0.36, 0.0038); s.seam(0.72, pale, [0.003, 0.007, 0.003], { many: 7, deep: 0.05, b: 0.7 }); s.seam(0.76, pale, [0.002, 0.004, 0.002], { many: 7, deep: 0.05, b: 0.7, alpha: 0.8 }); s.seam(0.34, pale, [0.003, 0.006, 0.003], { many: 4, deep: 0.08, b: 0.4 }); s.seam(0.94, C('#6f8fc4'), [0.003, 0.006, 0.003], { many: 13, deep: 0.02, b: 0.8, alpha: 0.9 })
      // the masts, on the dark water: each one leans towards the middle and is broken at the top
      for (const [t, h, lean, k] of [[0.3, 0.105, -0.032, 1], [0.47, 0.098, -0.04, 2], [0.62, 0.085, -0.044, 3]] as const) { const [x, y0] = s.at(t, 0.92), y = y0 + 0.004, top: V2 = [x + lean, y + h], p = (u: number, d = 0): V2 => [mix(x, top[0], u) + d, mix(y, top[1], u) - d * 0.35]; e.stroke([p(0), p(1)], pale, { wide: [0.0088, 0.0062], cut: true }); e.stroke([p(1), [top[0] - 0.024, top[1] - 0.018]], pale, { wide: [0.0062, 0.0036], cut: true }); for (const [u, r] of [[0.52, 0.026], [0.8, 0.019]] as const) e.stroke([p(u, -r), p(u, r * (k === 2 ? 0.35 : 1))], pale, { wide: [0.0042, 0.0042], cut: true }); e.stroke([p(0.96), [x + 0.03, y + 0.004]], pale, { wide: [0.0018, 0.0018], cut: true, alpha: 0.85 }) }
      // the torn sail at the tip
      const tear: V2[] = [s.at(0.8, 0.06), s.at(0.9, 0.05), s.at(0.985, 0.4), s.at(0.93, 0.62), s.at(0.9, 0.44), s.at(0.87, 0.78), s.at(0.84, 0.5), s.at(0.79, 0.7), s.at(0.8, 0.36)]; e.area(tear, sail, { round: false }); e.stroke([...tear, tear[0]!], 'ink', { wide: [0.0036, 0.0036], cut: true }); e.stroke([s.at(0.86, 0.1), s.at(0.88, 0.42)], C('#b89e78'), { wide: [0.003, 0.003] }); e.stroke([s.at(0.93, 0.18), s.at(0.93, 0.5)], C('#b89e78'), { wide: [0.003, 0.003] })
      eye(e, at, [[1.4, c.deep], [1.16, pale], [0.98, C('#4c5f2c')], [0.76, C('#d9ec66')]])
    } },
}

export const painted = (id: string): boolean => id in PAINTS
export function greatSheet(id: string): Easel {
  const e = new Easel(...BIG.sheet), g = GREATS[id]!, p = PAINTS[id]!, c = p.coat, on = (name: keyof typeof BIG.parts, base: string, work: () => void) => e.on(BIG.parts[name], base, work)
  on('fore', c.wing, () => p.wing(new Skin(e, g.kind.fore, false), c, g)); on('hind', c.wing, () => p.wing(new Skin(e, g.kind.hind, true), c, g)); on('body', c.fur, () => body(e, c, p.body)); on('tuft', c.fur, () => tuft(e, c)); return e
}
