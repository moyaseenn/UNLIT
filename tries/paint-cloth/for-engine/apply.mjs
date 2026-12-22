// Puts the soft things (rope, cloth, sacking, leather, skin, lace) into a copy of the renderer:   node ~/Developer/unlit-try/paint-cloth/for-engine/apply.mjs ~/Developer/unlit-try/engine
// Art A's strips have to be in first (cloth.ts, hand.ts, iron.ts ... each in its own file). It looks at every place first: if one is missing nothing is written and it says which. Running it twice does no harm.
// Then, in that folder:   node tools/paint/run.ts rope cloth weave leather skin lace endCloth && node tools/paint/pack.ts 80
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const to = process.argv[2], from = new URL('../', import.meta.url).pathname; if (!to) { console.error('which folder?'); process.exit(1) }
const C = 'src/render/paint/colours.ts', N = 'src/render/paint/names.ts', P = 'src/world/pieces.ts', M = 'src/world/make.ts', S = 'tools/paint/strips.ts'
/** one colour family as it stands in my own table */
const six = name => { const l = readFileSync(join(from, C), 'utf8').match(new RegExp(`  ${name}: \\[[^\\]]*\\]`)); if (!l) throw new Error('no such family: ' + name); return l[0] }
/** file, what stands there now (text or pattern), what comes instead */
const places = [
  // a rope's paper goes round it exactly once, however thick it is, so its strands are as fat as the rope
  [P, "  const own = Math.abs(Math.sin(seed * 78.2 + 1.7) * 143.7) % 1, busy =", "  const girth = name === 'rope' ? TALL / Math.max(1e-3, Q.v1 - Q.v0) : 1 // the paper of a rope goes round it exactly once, so its strands are as fat as the rope\n  const own = Math.abs(Math.sin(seed * 78.2 + 1.7) * 143.7) % 1, busy ="],
  [P, "u = uv[0] - (glowing ? 0 : Q.u0); let v = uv[1] - (glowing ? 0 : row ? side.v0 : Q.v0);", "u = (uv[0] - (glowing ? 0 : Q.u0)) * girth; let v = (uv[1] - (glowing ? 0 : row ? side.v0 : Q.v0)) * girth;"],
  [M, "const u = Math.max(1, Math.round((Math.PI * 2 * rad) / 0.15625)) * 0.15625, sides = 6;", "const girth = TALL / (Math.PI * 2 * rad), sides = 6;"],
  [M, "...N, run, (u * j) / sides)", "...N, run * girth, (TALL * j) / sides)"],
  // a thing from the lathe has its paper cut open at one place, and two ends that don't belong together meet there. All our lathes begin at the front, so that was in the middle of every pot, plug and cushion
  [P, "/** Writes one piece with the pen, wherever the pen stands right now. */", `/** The paper of a thing from the lathe (and of a cord) goes once round and is cut open at one place. If that place looks at us, it moves round to the back. */
const seams = new WeakMap<Shape, Shape>()
function seamBehind(S: Shape): Shape {
  const was = seams.get(S); if (was) return was
  const n = S.p.length, spot = (i: number) => S.p[i]!.map(x => Math.round(x * 500)).join(), up = Array.from({ length: n / 3 }, (_, t) => t), root = (i: number): number => { while (up[i] !== i) { up[i] = up[up[i]!]!; i = up[i]! } return i }, seen = new Map<string, number>(), uv = S.uv.map((q): V2 => [q[0], q[1]])
  for (let i = 0; i < n; i++) { const k = spot(i) + '|' + S.uv[i]!.map(x => Math.round(x * 500)).join(), t = Math.floor(i / 3), o = seen.get(k); if (o === undefined) seen.set(k, t); else up[root(t)] = root(o) } // faces whose paper hangs together
  const sheets = new Map<number, number[]>(); for (let i = 0; i < n; i++) { const r = root(Math.floor(i / 3)), l = sheets.get(r); if (l) l.push(i); else sheets.set(r, [i]) }
  let moved = false; for (const l of sheets.values()) for (const q of [0, 1] as const) {
    let lo = 1e9, hi = -1e9, z = 0; for (const i of l) { lo = Math.min(lo, S.uv[i]![q]); hi = Math.max(hi, S.uv[i]![q]); z += S.p[i]![2] / l.length }
    const first = l.filter(i => S.uv[i]![q] < lo + 0.002), last = new Set(l.filter(i => S.uv[i]![q] > hi - 0.002).map(spot)); if (hi - lo < 0.05 || first.filter(i => last.has(spot(i))).length < first.length * 0.7) continue // it doesn't go all the way round
    if (first.reduce((a, i) => a + S.p[i]![2] / first.length, 0) < z) continue // its opening is at the back already
    for (let t = 0; t < l.length; t += 3) if ((S.uv[l[t]!]![q] + S.uv[l[t + 1]!]![q] + S.uv[l[t + 2]!]![q]) / 3 < (lo + hi) / 2) for (let k = 0; k < 3; k++) uv[l[t + k]!]![q] += hi - lo
    moved = true
  }
  const made = moved ? { p: S.p, uv } : S; seams.set(S, made); seams.set(made, made); return made
}
/** Writes one piece with the pen, wherever the pen stands right now. */`],
  [P, "S = glowing ? glowing[0] : h.lay ? lay(base, h.lay) : base, Q = study(S, P.crease), name = h.paint === 'plain' ? undefined : h.paint, def = name ? defOf(name) : undefined,", "name = h.paint === 'plain' ? undefined : h.paint, def = name ? defOf(name) : undefined, S = glowing ? glowing[0] : h.lay ? lay(base, h.lay) : def?.kind === 'field' ? seamBehind(base) : base, Q = study(S, P.crease),"],
  // the pale worn line belongs on an edge. A ball, a cushion, a plug has none, and there it ran along the top as two black lines
  [P, "  for (let t = 0; t < Q.end.length; t++) {\n    const e = Q.end[t]!,", "  const bent = new Set(def?.kind === 'field' ? Q.sides.flatMap(s => (s.kind === 'round' ? s.tris.map(t => Q.soft[t]!) : [])) : []) // the pale worn line belongs on an edge, and what bends softly (a ball, a cushion, a plug) has none\n  for (let t = 0; t < Q.end.length; t++) {\n    const e = Q.end[t]!, noEdge = bent.has(Q.soft[t]!),"],
  [P, "p.top = Q.top[i]!; p.bot = Q.bot[i]!;", "p.top = noEdge ? 99 : Q.top[i]!; p.bot = noEdge ? 99 : Q.bot[i]!;"],
  [N, "{ name: 'leather', kind: 'field', rows: 1, edge: 3, cut", "{ name: 'leather', kind: 'field', rows: 1, cut"], // padded leather has no edge that wears pale
  // the end of something soft is the same skin going round, not a cut: it keeps the paper of the thing
  [P, "p.seed = e ? ((seed + 171) % 254) - 127 : seed;", "p.seed = e && def?.kind !== 'field' ? ((seed + 171) % 254) - 127 : seed;"],
  [S, /import \{[^}]*\} from '\.\/iron\.ts'/, m => m.replace(/ leather,/, '').replace(/, skin|skin, /, '')],
  [S, /import \{[^}]*\} from '\.\/cloth\.ts'/, () => "import { cloth, endCloth, lace, leather, rope, skin, weave } from './cloth.ts'"],
  // lace: a layer of its own where every place is a certain piece (an edge, a corner that hangs down, a middle), so its paper keeps its place, like garden's leaves
  [S, 'leaf: leaves,', 'leaf: leaves, lace,'],
  [N, "  { name: 'leaf', kind: 'placed', rows: 1 },\n", "  { name: 'leaf', kind: 'placed', rows: 1 },\n  { name: 'lace', kind: 'placed', rows: 1, behind: 0.8 },\n"],
  [N, "| 'clear' | 'leaf'", "| 'clear' | 'leaf' | 'lace'"],
  [P, "  const girth = name === 'rope' ?", "  const lies = def?.kind === 'placed' // its paper is already the place it has on the layer\n  const girth = name === 'rope' ?"],
  [P, "u = (uv[0] - (glowing ? 0 : Q.u0)) * girth; let v = (uv[1] - (glowing ? 0 : row ? side.v0 : Q.v0)) * girth;", "u = (uv[0] - (glowing || lies ? 0 : Q.u0)) * girth; let v = (uv[1] - (glowing || lies ? 0 : row ? side.v0 : Q.v0)) * girth;"],
  ...['hemp', 'leather', 'cloth'].map(n => [C, new RegExp(`  ${n}: \\[[^\\]]*\\]`), () => six(n)]),
]
const text = {}, missing = [], read = f => (text[f] ??= readFileSync(join(to, f), 'utf8'))
for (const [f, a, b] of places) { const s = read(f); if (typeof a === 'string') { if (s.includes(b) || places.some(([g, c, d]) => g === f && c === b && s.includes(d))) continue; if (s.split(a).length !== 2) missing.push(`${f}: ${a.trim().slice(0, 100)}`); else text[f] = s.replace(a, () => b) } else if (!a.test(s)) missing.push(`${f}: ${a}`); else text[f] = s.replace(a, b) }
if (missing.length) { console.error('nothing written, these places are gone:\n' + missing.join('\n')); process.exit(1) }
for (const [f, s] of Object.entries(text)) writeFileSync(join(to, f), s)
if (join(to) !== join(from)) copyFileSync(join(from, 'tools/paint/cloth.ts'), join(to, 'tools/paint/cloth.ts')); console.log('rope, cloth, sacking, leather and skin are in')
