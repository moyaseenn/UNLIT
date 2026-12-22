// The painted strips, by name. The order is the order of the layers on the picture (tools/paint/strips.ts paints them).
// strip: one row is one face of a plank, a post, a stone, stretched across it. course: rows lie on top of each other (tiles, blocks), high = metres of one.
// field: one surface that repeats both ways, long and high = how many metres the whole layer is. over: what is laid over a strip, at its ends or along its edges.
// mark: small single things laid by hand (marks below), and rows that run along the foot of a wall.
export type Kind = 'strip' | 'course' | 'field' | 'over' | 'mark' | 'glass' | 'own' | 'placed'
export interface StripDef { name: string; kind: Kind; rows: number; ends?: string; /** which pair of rows of the layer `edge` runs along its long edges */ edge?: number; high?: number; long?: number; /** what it throws back: 0 nothing, 1 as much as lacquer, 2 bare metal, which mirrors by the colour of its paint */ shine?: number; /** how narrow the mirrored spot of a lantern is that somebody carries past right in front of it, if that isn't what `smooth` says */ near?: number; /** how deep the painted lines are cut into it (metres) */ cut?: number; /** how much of its lines is gone from afar (0 = none, a line stays a line) */ quiet?: number; /** how much of the cool light from behind the houses it takes where it faces up: lacquer 1.1, stone .9, wood .4, tiles .1, earth and leaves none */ behind?: number; /** how smooth it is, 0 to 1: the smoother, the smaller and brighter the lamp's white spot on it (metal .84, lacquer .74, bare boards .4) */ smooth?: number }
const defs = [
  { name: 'plank', kind: 'strip', rows: 2, ends: 'endWood', edge: 0, cut: 0.026, behind: 0.35, shine: 0.6, smooth: 0.35 },
  { name: 'post', kind: 'strip', rows: 2, ends: 'endWood', edge: 0, cut: 0.026, behind: 0.4, shine: 1, smooth: 0.42 },
  { name: 'board', kind: 'strip', rows: 2, ends: 'endPaint', edge: 1, cut: 0.01, behind: 0.6, shine: 1, smooth: 0.74, near: 7 }, // near: whole walls are made of these. A lantern held in front of one makes the wood around it brighter, it isn't mirrored as a white spot next to nothing
  { name: 'stone', kind: 'strip', rows: 2, ends: 'endStone', edge: 2, cut: 0.01, behind: 0.9 },
  { name: 'blocks', kind: 'course', rows: 2, high: 0.46, cut: 0.01, behind: 0.8 },
  { name: 'cobble', kind: 'field', rows: 1, long: 10, high: 5, cut: 0.012, quiet: 0.75, behind: 0.35 },
  { name: 'tile', kind: 'course', rows: 4, high: 0.26, cut: 0.01, behind: 0.12, shine: 0.9, smooth: 0.59 },
  { name: 'plaster', kind: 'field', rows: 1, long: 5, high: 2.5, behind: 0.35, shine: 0.6, smooth: 0.6 },
  { name: 'brick', kind: 'field', rows: 1, long: 5, high: 2.5, cut: 0.01, behind: 0.25, shine: 0.4, smooth: 0.4 },
  { name: 'metal', kind: 'field', rows: 1, ends: 'endMetal', edge: 3, behind: 0.5, shine: 2, smooth: 0.88 },
  { name: 'skin', kind: 'field', rows: 1, edge: 3, cut: 0.003, behind: 1.1, shine: 1, smooth: 0.8 },
  { name: 'leather', kind: 'field', rows: 1, edge: 3, cut: 0.01, behind: 0.5, shine: 0.8, smooth: 0.6 },
  { name: 'rope', kind: 'field', rows: 1, cut: 0.012, behind: 0.2, shine: 0.3, smooth: 0.1 },
  { name: 'cloth', kind: 'field', rows: 1, ends: 'endCloth', behind: 0.3 },
  { name: 'weave', kind: 'field', rows: 1, cut: 0.008, quiet: 0.6 },
  { name: 'leaf', kind: 'placed', rows: 1 },
  { name: 'endWood', kind: 'over', rows: 2 },
  { name: 'endPaint', kind: 'over', rows: 2 },
  { name: 'endStone', kind: 'over', rows: 2 },
  { name: 'endMetal', kind: 'over', rows: 2 },
  { name: 'endCloth', kind: 'over', rows: 1 },
  { name: 'edge', kind: 'over', rows: 8 },
  { name: 'marks', kind: 'mark', rows: 1 },
  { name: 'foot', kind: 'mark', rows: 4 },
] as const satisfies StripDef[]
export const STRIPS: readonly StripDef[] = defs
/** Layers used in a second way. planks, boards: many of them side by side on one flat face, with their joints drawn, for walls, floors, doors that are only one surface. clear: round glass you can look through, it draws its own black border. own: a building's own sheet in full colour (own.ts). */
const again = [
  { name: 'planks', of: 'plank', kind: 'course', rows: 2, ends: 'endWood', high: 0.3, edge: 0, cut: 0.026, behind: 0.35, shine: 0.6, smooth: 0.35 },
  { name: 'boards', of: 'board', kind: 'course', rows: 2, ends: 'endPaint', high: 0.3, edge: 1, cut: 0.01, behind: 0.6, shine: 0.55, smooth: 0.42 }, // whole walls: paint that has stood in the salt wind for years, so a lamp makes a wide soft glow on it and no white dot
  { name: 'clear', of: 'skin', kind: 'glass', rows: 1 },
  { name: 'own', of: 'marks', kind: 'own', rows: 1 },
  { name: 'moss', of: 'leaf', kind: 'mark', rows: 1 },
  { name: 'slate', of: 'board', kind: 'strip', rows: 2, ends: 'endPaint', edge: 1, cut: 0.01, behind: 0.1 }, // boards painted with blackboard paint: nothing shines back, or nobody could read what stands on them
] as const satisfies (StripDef & { of: string })[]
export type PaintName = 'plank' | 'post' | 'board' | 'stone' | 'blocks' | 'cobble' | 'tile' | 'plaster' | 'brick' | 'metal' | 'skin' | 'leather' | 'rope' | 'cloth' | 'weave' | 'planks' | 'boards' | 'clear' | 'leaf' | 'slate'
/** Pattern numbers from here on are painted strips: p.ink('wood', PAINT.plank). */
export const FIRST = 64
export const PAINT = Object.fromEntries([...defs, ...again].map((d, i) => [d.name, FIRST + i])) as Record<PaintName | 'marks' | 'foot' | 'own' | 'moss', number>
export const defOf = (name: PaintName): StripDef => [...STRIPS, ...again].find(d => d.name === name)!
/** one flat colour, no strip at all */
export const PLAIN = 63
export const LAYERS = defs.length, LONG = 5, TALL = 1.25, WIDE_PX = 1024, TALL_PX = 256, EDGE = defs.findIndex(d => d.name === 'edge')
/** From how smooth a thing is to how narrow the lamp's spot on it gets (measured on her sheets): .88 gives 700, .74 145, .4 17. */
export const spotOf = (smooth: number): number => (10 / Math.log2(0.968 * smooth ** 2.1 + 0.03)) ** 2
/** All of it for the shader, as a small picture of 32 x 4 numbers. Row 0: layer, rows, kind (0 strip, 1 course, 2 field, 3 mark, 4 glass, 5 own sheet, 6 placed), layer of the ends or -1. 1: height of a course or field, rows of the ends, how much it mirrors, pair of edge rows or -1.
 * 2: length, depth of the cuts, nothing yet, how much of the lines goes from afar. 3: how much of the cool light from behind it takes, how narrow its shine is, how much its lines light up at night, how narrow the shine of a lantern right in front of it is. */
export const table = (): Float32Array => {
  const t = new Float32Array(32 * 4 * 4), kind: Record<Kind, number> = { strip: 0, course: 1, field: 2, over: 3, mark: 3, glass: 4, own: 5, placed: 6 }
  ;[...STRIPS, ...again].forEach((d: StripDef & { of?: string }, i) => {
    const e = d.ends ? STRIPS.findIndex(x => x.name === d.ends) : -1, row = (n: number, v: number[]) => t.set(v, (n * 32 + i) * 4)
    row(0, [d.of ? STRIPS.findIndex(x => x.name === d.of) : i, d.rows, kind[d.kind], e]); row(1, [d.high ?? TALL, e < 0 ? 1 : STRIPS[e]!.rows, d.shine ?? 0, d.edge ?? -1]); row(2, [d.long ?? LONG, d.cut ?? 0, 0, d.quiet ?? 0]); row(3, [d.behind ?? 0, spotOf(d.smooth ?? 0), d.kind === 'placed' ? 0 : 1, d.near ?? spotOf(d.smooth ?? 0)])
  })
  return t
}

// ---- marks: where each one lies on the layer `marks` (metres: left, top, width, height), and where it is held (0..1 across, 0..1 down): rust hangs from its bolt, dirt sits in its corner
export interface MarkDef { at: [number, number, number, number]; hold: [number, number]; mat: string }
export const MARKS = {
  rust: { at: [0, 0, 0.3125, 1.25], hold: [0.5, 0.04], mat: 'rust' },
  rust2: { at: [0.3125, 0, 0.3125, 1.25], hold: [0.5, 0.04], mat: 'rust' },
  crack: { at: [0.625, 0, 0.625, 1.25], hold: [0.5, 0.02], mat: 'dirt' },
  sill: { at: [1.25, 0, 1.25, 0.625], hold: [0.5, 0], mat: 'dirt' },
  stain: { at: [1.25, 0.625, 1.25, 0.625], hold: [0.5, 0.5], mat: 'dirt' },
  corner: { at: [2.5, 0, 0.625, 0.625], hold: [0, 1], mat: 'dirt' },
  bricks: { at: [2.5, 0.625, 0.9375, 0.625], hold: [0.5, 0.5], mat: 'brick' },
  chip: { at: [3.125, 0, 0.3125, 0.3125], hold: [0.5, 0.5], mat: 'sand' },
  chip2: { at: [3.125, 0.3125, 0.3125, 0.3125], hold: [0.5, 0.5], mat: 'sand' },
  crack2: { at: [3.4375, 0, 0.3125, 0.625], hold: [0.5, 0.02], mat: 'dirt' },
  flake: { at: [3.4375, 0.625, 0.625, 0.625], hold: [0.5, 0.5], mat: 'brick' },
  split: { at: [3.75, 0, 1.25, 0.15625], hold: [0, 0.5], mat: 'dirt' },
  scratch: { at: [3.75, 0.15625, 0.625, 0.46875], hold: [0.5, 0.5], mat: 'dirt' },
  drip: { at: [4.375, 0.15625, 0.625, 0.46875], hold: [0.5, 0], mat: 'dirt' },
  soot: { at: [4.0625, 0.625, 0.9375, 0.625], hold: [0.5, 1], mat: 'soot' },
} as const satisfies Record<string, MarkDef>
export type MarkName = keyof typeof MARKS
/** rows that run along the foot of a wall or a kerb, 5 m long and .3125 high, their lower edge on the ground */
export const FEET = { moss: { row: 0, mat: 'moss' }, tide: { row: 1, mat: 'dirt' }, dirt: { row: 2, mat: 'dirt' }, grass: { row: 3, mat: 'moss' } } as const
export type FootName = keyof typeof FEET
