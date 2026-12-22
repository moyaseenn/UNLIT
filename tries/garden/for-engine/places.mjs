// What the renderer needs so that plants can grow: [file, what stands there, what stands there afterwards]. Nothing else of it changes.
const N = 'src/render/paint/names.ts', M = 'src/world/make.ts', C = 'src/render/paint/colours.ts', S = 'tools/paint/strips.ts'
export const files = ['src/world/plants.ts', 'src/render/paint/leaves.ts', 'tools/paint/leaves.ts', 'dev/paint-plants.ts']
export const places = [
  // the layer, and moss as a mark that is cut out of the same layer
  [N, "  { name: 'endWood', kind: 'over', rows: 4 },\n", "  { name: 'leaf', kind: 'placed', rows: 1 },\n  { name: 'endWood', kind: 'over', rows: 4 },\n"],
  [N, "  { name: 'own', of: 'marks', kind: 'own', rows: 1 },\n", "  { name: 'own', of: 'marks', kind: 'own', rows: 1 },\n  { name: 'moss', of: 'leaf', kind: 'mark', rows: 1 },\n"],
  [N, "| 'boards' | 'clear'\n", "| 'boards' | 'clear' | 'leaf'\n"],
  [N, "Record<PaintName | 'marks' | 'foot' | 'own', number>", "Record<PaintName | 'marks' | 'foot' | 'own' | 'moss', number>"],
  [S, "import { edges, foot, marks } from './marks.ts'\n", "import { edges, foot, marks } from './marks.ts'\nimport { leaves } from './leaves.ts'\n"],
  [S, "edge: edges, marks, foot,\n", "edge: edges, marks, foot, leaf: leaves,\n"],
  ['src/world/pen.ts', 'this.pat === PAINT.marks || this.pat === PAINT.foot', 'this.pat === PAINT.marks || this.pat === PAINT.moss || this.pat === PAINT.foot'],
  // short calls: m.tuft, m.crack, m.vine, m.bush, and m.mark('moss' | 'moss2' | 'cushion')
  [M, "import type { Veil } from '../render/paint/veil'\n", "import type { Veil } from '../render/paint/veil'\nimport { MOSS } from '../render/paint/leaves'\nimport * as plants from './plants'\n"],
  [M, ": MARKS[name as MarkName]; if (!m) throw", ": name in MOSS ? { at: MOSS[name as keyof typeof MOSS], hold: [0.5, name === 'cushion' ? 0.5 : 0.2], mat: 'moss' } : MARKS[name as MarkName]; if (!m) throw"],
  [M, "own ? PAINT.own : PAINT.marks); p.wear = o.k", "own ? PAINT.own : name in MOSS ? PAINT.moss : PAINT.marks); p.wear = o.k"],
  [M, "  /** Anything turned on a lathe, painted. */\n", "  /** Plants (plants.ts), after everything they lean on and after the marks. */\n  tuft(at: V3, o?: plants.Tuft): void { plants.tuft(this, at, o) }\n  crack(at: V3, o?: plants.Crack): void { plants.crack(this, at, o) }\n  vine(path: (V2 | V3)[], o?: plants.Vine): void { plants.vine(this, path, o) }\n  bush(at: V3, o?: plants.Bush): void { plants.bush(this, at, o) }\n  /** Anything turned on a lathe, painted. */\n"],
  // their colours: gray green, blue green, olive. Salt and wind, no meadow
  [C, "  // what gets on things\n", `  // plants (plants.ts), with a dark brother for what stands behind
  shore: ['#17382f', '#52845f', '#c0d684', '#c4994c', '#080f0d', '#6aa6a0'],
  shoreDark: ['#0e2623', '#325e4e', '#7fa974', '#8a6a38', '#070d0c', '#4c7c7c'],
  salt: ['#143834', '#47786a', '#b6cf96', '#a8683a', '#080f0f', '#7fb0b4'],
  ivy: ['#123424', '#457f46', '#b9cf68', '#a8682e', '#070d09', '#5a9a8a'],
  ivyDark: ['#0e2824', '#30604a', '#90b05c', '#7a4c28', '#060b09', '#4a7c74'],
  coin: ['#17392a', '#4c7f4c', '#bcd07c', '#7d7a3c', '#081009', '#74b0a0'],
  coinDark: ['#122c24', '#34603f', '#86a862', '#66633a', '#070d08', '#54887c'],
  bush: ['#1e4428', '#689a48', '#d6de7c', '#a86c34', '#090f09', '#7aa68a'],
  bushDark: ['#143022', '#3f6e3c', '#98b45c', '#7c5228', '#070c08', '#54806c'],
  bark: ['#2a2420', '#6e6248', '#aa9c70', '#8a6a42', '#120d0a', '#7a7c84'],
  // what gets on things
`],
  // the tower's bench: its paint.ts says  export { towerPlants as PLANTS } from './plants.ts'
  ['dev/paint-tower.ts', "interface Theirs { ", "interface Theirs { PLANTS?: (m: Make) => void; "],
  ['dev/paint-tower.ts', "  return { lamps: theirs.LAMPS?.map(", "  if (!q.has('noplants')) theirs.PLANTS?.(m) // last of all, so that no mark lands on a leaf\n  return { lamps: theirs.LAMPS?.map("],
  // the kit alone: /dev/paint.html?what=plants
  ['dev/paint.ts', "what === 'plank' ?", "what === 'plants' ? (await import('./paint-plants')).plants : what === 'plank' ?"],
]
