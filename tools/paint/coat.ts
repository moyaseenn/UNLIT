// Old paint on wood: boards of a wall, doors, shutters, awning poles. docs/ART.md, 5, "Painted wood, old".
// What the eye should see: one calm colour with two or three pale folds in it, long and wavy. It is worn only where hands and weather get at it, at the ends and along the edges, and there the same four things always lie side by side:
// charcoal where the paint is gone, a thick orange rim that comes and goes, then the paint, and just inside it a pale lick. Its border is made of brush tongues that run along the grain: round tips, deep narrow gaps.
// Never saw teeth, never steps, never a thin line all the way round, never a hole in the open middle.
import { Field, PX, flecks, smoke, veins, type Family, type Vein } from './hand.ts'
import { clamp, dice, grit, mix, step, type Dice, type Paper } from './paper.ts'
import { CELL, CELLS, fade, fromCut, piece, split } from './wood.ts'

export const COAT: Family = ['#0c2a44', '#1d5a7c', '#5a9fb4', '#d9742e', '#060c14', '#6a90c4']

/** The coat itself: calm. Big soft changes, two or three folds with a pale line on their crest, a few dark smudges, hardly any crack. */
export function board(p: Paper, row: number, seed: string): void {
  const F = new Field(p), r = dice('coat' + seed), dusk = smoke(p, seed + 'dusk', 0.7, 0.05, -0.34, 0.1), sky = smoke(p, seed + 'sky', 1.3, 0.14, -0.22, 0.14)
  F.swells(seed + 'big', 1.3, 0.24, 0.085).swells(seed + 'cloud', 0.52, 0.07, 0.045).add('t', (u, v) => 0.07 * sky(u, v) - 0.11 * dusk(u, v)).add('a', (u, v) => 0.3 * sky(u, v)).hairs(seed, 0.045, { long: 0.6, wide: 2, calm: 0.1 })
  folds(F, veins(p, seed + 'fold', { gap: row ? 0.13 : 0.19, wave: 0.03, turn: 0.9, sway: 0.035, w: [1.7, 2.9], long: [0.9, 2.6], rest: [0.5, 1.7] }), r)
  // cracks of the wood below: two or three thin ones, long, far apart
  F.lines(veins(p, seed, { gap: row ? 0.2 : 0.3, wave: 0.02, turn: 0.9, sway: 0.035, w: [1.8, 3], long: [0.6, 1.9], rest: [0.9, 2.8], g: [0.95, 0.72], lean: 0.05, glint: 0.12 }), seed, { rough: 0.35 })
  for (let k = 0; k < 4; k++) { const u = r.f(0, p.long), v = r.f(0.04, p.wide - 0.04), l = r.f(0.03, 0.08); F.pull([[u, v], [u + l * 0.5, v + r.s(0.003)], [u + l, v + r.s(0.006)]], r.f(1.5, 2.4), -r.f(0.25, 0.4), { side: 0, ends: [0.2, 0.5] }) } // a few ticks, that is all that happens here
  F.calm().lay(COAT)
}
/** The brush went over the board twice and left folds: a thin pale crest, light that falls away softly to one side of it, a breath of shadow on the other. */
function folds(F: Field, V: Vein[], r: Dice): void {
  const { p, t } = F, { w, h, k } = p
  for (const l of V) { const side = r() < 0.6 ? 1 : -1, wide = r.f(12, 26), crest = r.f(0.2, 0.36), glow = r.f(0.09, 0.17)
    for (let x = 0; x < w; x++) { const i = l.ink[x]!; if (i < 0.02) continue; const y = l.y[x]! * k, half = (l.w / 2) * (0.35 + 0.65 * i); for (let j = Math.max(0, Math.floor(y - wide - 2)); j <= Math.min(h - 1, Math.ceil(y + wide + 2)); j++) { const q = (j + 0.5 - y) * side, e = Math.abs(q); t[j * w + x]! += crest * Math.min(1, i * 1.6) * step(half + 0.8, half - 0.5, e) + (q > 0 ? glow * i * (1 - step(0, wide * (0.45 + 0.55 * i), q)) : -0.05 * i * (1 - step(1, 9, e))) } } }
}

/** One gap in the paint: where it runs, how wide its charcoal is at the end of the board (dots), how far in it goes (metres), and the orange on its left and right side: how thick (dots), how long (metres) */
interface Gap { v: number; w: number; l: number; /** how much of it lies above its line: the smaller side runs straight, the bigger one leans */ lean: number; y: (a: number) => number; o: [[number, number], [number, number]] }
/** One tongue of paint between two gaps. tip: how far it stays back from the cut (metres), below 0: it runs on over the rim. o: how thick the orange on its tip is (dots), 99: all the way to the cut and over the rim. */
interface Tongue { tip: number; o: number }
type Two = [number, number]
/** how a kind of end is torn. tongue, tip, deep and long in metres, gap and orange in dots. whole: how many tongues run on over the rim. much: how many gaps and tips carry orange. rim: how much of the rim is orange where the paint stays far back */
interface Torn { tongue: Two; tip: Two; deep: Two; gap: Two; orange: Two; long: Two; whole: number; much: number; rim: number; lick: number; back: number }
const KINDS: Record<string, Torn> = {
  whole: { tongue: [0.16, 0.3], tip: [0.005, 0.014], deep: [0.06, 0.16], gap: [4, 8], orange: [99, 99], long: [0.03, 0.09], whole: 0.65, much: 0.5, rim: 0, lick: 0.5, back: 8 },
  beam: { tongue: [0.12, 0.26], tip: [0.006, 0.018], deep: [0.1, 0.28], gap: [6, 12], orange: [99, 99], long: [0.06, 0.18], whole: 0.4, much: 0.6, rim: 0.5, lick: 0.6, back: 12 },
  post: { tongue: [0.1, 0.22], tip: [0.012, 0.034], deep: [0.14, 0.36], gap: [6, 13], orange: [99, 99], long: [0.12, 0.34], whole: 0.15, much: 0.75, rim: 0.7, lick: 0.75, back: 18 },
  old: { tongue: [0.08, 0.2], tip: [0.04, 0.16], deep: [0.2, 0.42], gap: [7, 15], orange: [7, 13], long: [0.14, 0.32], whole: 0, much: 0.75, rim: 0.85, lick: 0.75, back: 18 },
  door: { tongue: [0.05, 0.1], tip: [0.02, 0.07], deep: [0.12, 0.33], gap: [6, 13], orange: [0, 0], long: [0.1, 0.1], whole: 0, much: 0, rim: 0, lick: 0.75, back: 5 },
}
/** Sixteen ends, two rows of eight, from hardly touched to torn far in: the more a board is worn, the further back in the row it takes its end. */
const ORDER = [['whole', 'beam', 'beam', 'post', 'post', 'post', 'old', 'old'], ['whole', 'whole', 'beam', 'post', 'beam', 'door', 'post', 'old']]
/** The end of a painted board. Black gaps come in from the cut, narrow and deep, one side straight, the other leaning. Between them stand tongues of paint with round tips. Between the paint and the cut lies the orange, and it goes on over the rim. */
export function endPaint(p: Paper, row: number, seed: string): void {
  const F = new Field(p), r = dice('ep' + seed)
  for (let c = 0; c < CELLS; c++) {
    const u0 = c * CELL, end = seed + c, K = KINDS[ORDER[row]![c]!]!, N = grit('to' + end), Q = grit('eq' + end), gaps: Gap[] = [], tongues: Tongue[] = [], coin = (): Two => (r() < K.much ? [r.f(6, 11), r.f(...K.long)] : [0, 1])
    for (let v = 0, last = false; ;) { // it begins and stops with the same plain gap, half of it on either side: a board that is wider than a row goes on with another end from there
      if (last || v === 0) { gaps.push({ v: last ? p.wide : 0, w: 7, l: 0.17, lean: 0.5, y: () => (last ? p.wide : 0), o: [[0, 1], [0, 1]] }); if (last) break }
      else {
        const at = v, l = r.f(...K.deep) * (r() < 0.3 ? 0.45 : 1), drift = r.s(0.014), off = r() * 60, one = coin(), side = r() < 0.5
        gaps.push({ v, w: r.f(...K.gap), l, lean: r() < 0.5 ? r.f(0.1, 0.3) : r.f(0.7, 0.9), y: a => at + drift * (a / l) + 0.004 * N(a * 12, off), o: side ? [one, [0, 1]] : [[0, 1], one] })
      }
      tongues.push(r() < K.whole ? { tip: -0.2, o: 0 } : { tip: r.f(...K.tip), o: r() < K.much ? r.f(...K.orange) : 0 }); v += r.f(...K.tongue) * (r() < 0.25 ? 1.7 : 1); if (v > p.wide - K.tongue[0] * 0.7) last = true
    }
    for (let j = 0; j < p.h; j++) {
      const v = (j + 0.5) / p.k; let k = 0; while (k + 2 < gaps.length && gaps[k + 1]!.v < v) k++
      const A = gaps[k]!, B = gaps[k + 1]!, T = tongues[k]!, half = (B.v - A.v) / 2, q = Math.abs((v - A.v) / half - 1), tip = T.tip + (T.tip < 0 ? 0 : Math.min(half * 0.6, 0.05) * (1 - Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, q), 3))))) // a round tip: it stays back least in its middle
      for (let x = 0; x < Math.round(CELL * p.k); x++) {
        const u = (x + 0.5) / p.k, a = fromCut(u), into = Math.max(0, a), bite = 1.1 * N(a * 16, v * 52) + 0.6 * N(a * 46 + 7, v * 105), i = j * p.w + Math.round(u0 * p.k) + x, tipDots = (a - tip) / PX
        // paint: dots to the border of the paint, above 0 inside it. black: dots to the charcoal, above 0 it's still orange
        let paint = tipDots + bite, edge = 99, black = T.o > 90 ? 10 + 6 * Q(v * 15, 5) - 5 * step(0.6, 1, q) + a / PX : tipDots + (T.o ? T.o * clamp(0.75 + 0.9 * Q(v * 22, 5)) : 0) + bite * 0.7
        if (K.rim && a < 0.004 + 0.006 * N(v * 30, 71)) black = Math.max(black, 9 * (Q(v * 13, 77) + K.rim - 0.5) + 2 * N(a * 60, v * 60)) // the rim itself: orange, whatever lies behind it
        for (let g = Math.max(0, k - 1); g <= Math.min(gaps.length - 1, k + 2); g++) {
          const G = gaps[g]!, z = (v - G.y(into)) / PX, [ow, ol] = G.o[z < 0 ? 0 : 1], core = (a < 0 ? G.w * Math.max(0.35, 1 + a * 18) : G.w) * (z < 0 ? G.lean : 1 - G.lean) * Math.pow(Math.max(0, 1 - into / G.l), 0.55 + 0.7 * (z < 0 ? G.lean : 1 - G.lean)), band = ow * Math.pow(Math.max(0, 1 - into / ol), 0.6) * (1 + 0.4 * Q(into * 26, g * 7.3)), d = Math.hypot(z, (Math.max(0, a - G.l) / PX) * 0.45), e = Math.hypot(z, (Math.max(0, a - Math.max(G.l, ow ? ol : 0)) / PX) * 0.45)
          black = Math.min(black, d - core + bite * 0.6); if (e - core - band + bite < paint) { paint = e - core - band + bite; edge = g * 2 + (z < 0 ? 0 : 1) }
        }
        if (paint < 0.6) { // no paint: charcoal with a few paler streaks in it, and orange on the way to the paint
          const on = clamp(0.5 - paint), o = clamp(0.5 + black) * (black - paint > 1.8 ? 1 : 0), streak = a < 0 ? 0 : step(0.2, 0.6, Q(a * 7, v * 95)); F.b[i] = Math.max(on * o, clamp(-0.9 - paint)); F.t[i]! += on * mix(-0.4, 0.04 + 0.2 * Q(into * 14, v * 46), o); F.g[i] = Math.max(F.g[i]!, on * (1 - o) * (1 - 0.3 * streak)) }
        if (paint > -0.5) { // inside: a sure pale lick, broken, and light that runs out softly behind it
          const e = 0.9 * Q(into * 7 + 30, v * 13) + (edge === 99 ? K.lick - 0.45 : (gaps[edge >> 1]!.w * 37 + edge * 5) % 10 < K.lick * 7 ? 0.1 : -0.6), lick = step(-0.18, 0.2, e) * step(-0.4, 0.5, paint), thick = 1.6 + 3.4 * step(0, 0.7, e); F.t[i]! += lick * (0.36 * step(thick + 0.7, thick - 0.7, paint) + 0.15 * (1 - step(1, K.back, paint))) - (1 - lick) * 0.09 * (1 - step(3, 14, paint)) }
      }
    }
    // thin cracks that go on where a gap has closed
    for (const g of gaps) if (g.v > 0.01 && g.v < p.wide - 0.01 && r() < 0.6) split(F, u0, g.v, g.l * r.f(1, 1.5), g.w * r.f(0.35, 0.6), end + 'k' + g.v.toFixed(3), { drift: g.y(g.l) - g.v })
    // every tongue is a pull of its own: one a shade darker, the next a shade paler
    for (let k = 0; k + 1 < gaps.length; k++) { const a = gaps[k]!, b = gaps[k + 1]!, m = (a.v + b.v) / 2 + r.s(0.006), l = r.f(0.09, 0.3); if (r() < 0.55) { const t = u0 + Math.max(0, tongues[k]!.tip) + 0.014; F.pull([[t, m], [t + l * 0.5, m + r.s(0.004)], [t + l, m + r.s(0.008)]], Math.min(16, ((b.v - a.v) / PX) * r.f(0.3, 0.6)), r() < 0.55 ? -r.f(0.09, 0.17) : r.f(0.08, 0.16), { side: r() < 0.5 ? 1 : -1, ends: [0.02, 0.5], sure: 1.5 }) } }
  }
  fade(F).lay(COAT)
}

/** Along the long edges of a painted board, v = 0 is the edge. up: a pale line on the very rim, then a black stroke that swells and dies, orange beside it for a while. down: orange right on the rim, long pieces, deep tone between them. */
export function edgePaint(p: Paper, up: boolean, seed: string): void {
  const F = new Field(p), r = dice('ec' + seed), n = 34, A = grit('ea' + seed, n), B = grit('eb' + seed, n * 4), s = n / p.long, shake = (u: number) => A(u * s, 1) * 0.7 + B(u * s * 4, 5) * 0.4
  /** one long stroke beside the edge: `from` dots away from it, `wide` dots thick, thin at both ends */
  const stroke = (u: number, l: number, from: number, wide: number, lay: (i: number, m: number, d: number) => void) => { const way = r() < 0.5, off = r() * 40; for (let x = Math.round(u * p.k); x < Math.round((u + l) * p.k); x++) { const t = (x / p.k - u) / l, q = way ? t : 1 - t, e = Math.pow(Math.min(1, q * 3), 0.8) * Math.pow(Math.min(1, (1 - q) * 1.5), 0.8), c = from + 1.4 * shake(x / p.k + off), h = (wide / 2) * e * (1 + 0.35 * B((x / p.k) * s * 4 + off, 9)); for (let j = Math.max(0, Math.floor(c - h - 2)); j < Math.min(p.h, c + h + 2); j++) { const m = step(h + 0.7, h - 0.5, Math.abs(j + 0.5 - c)) * Math.min(1, h * 1.6); if (m > 0) lay(j * p.w + (x % p.w), m, j + 0.5 - c) } } }
  const black = (i: number, m: number) => { F.g[i] = Math.max(F.g[i]!, m) }, orange = (i: number, m: number) => { if (m > F.b[i]!) { F.t[i] = mix(F.t[i]!, 0.6, m); F.b[i] = m } }
  if (up) {
    const pale = flecks(p, seed + 'pale', 0.8, 9, -0.2, 0.35); F.add('t', (u, v) => { const y = v / PX, w = 2 + 0.7 * shake(u); return 0.34 * pale(u, 0) * step(w + 0.7, w - 0.5, y) + 0.05 * (1 - step(4, 20, y)) })
    piece(p, r, [0.35, 0.95], [0.35, 1.1], (u, l) => { const c = r.f(4.5, 7.5), w = r.f(3.4, 7); if (r() < 0.75) stroke(u + r.f(0, l * 0.4), Math.min(l * r.f(0.5, 0.9), 0.65), c + w * 0.5 + r.f(0.5, 2.5), r.f(4.5, 8), orange); stroke(u, l, c, w, black); if (r() < 0.6) F.pull([[u + l * 0.1, (c + w + 5) * PX], [u + l * 0.5, (c + w + 6.5) * PX], [u + l * 0.95, (c + w + 4) * PX]], r.f(1.8, 2.8), 0.3, { side: 0, ends: [0.3, 0.4] }) })
  } else {
    F.add('t', (u, v) => -0.17 * (1 - step(3, 17, v / PX + 4 * shake(u))))
    piece(p, r, [0.3, 0.9], [0.12, 0.6], (u, l) => { const w = r.f(5, 10); stroke(u, l, 0.6, w * 1.6, orange); if (r() < 0.4) F.pull([[u, (w + 2.5) * PX], [u + l * 0.5, (w + 4) * PX], [u + l, (w + 2) * PX]], r.f(1.6, 2.4), 0.28, { side: 0, ends: [0.3, 0.4] }) })
    piece(p, r, [0.2, 0.7], [0.5, 1.6], (u, l) => stroke(u, l, 0, r.f(3, 7), black))
  }
  F.lay(COAT)
}
