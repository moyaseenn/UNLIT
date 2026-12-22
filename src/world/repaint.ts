// The old street in the new paint. Every house was drawn with a material and a pattern ('cream', PAT.brick). This table says which painted strip that becomes,
// so the whole world can be painted with one switch (Pen.repaint) and not one house has to be touched. Houses that are made anew (make.ts) don't need it.
import { paint } from '../render/paint/colours'
import { MARKS, PAINT, PLAIN, TALL, defOf, type MarkName, type PaintName } from '../render/paint/names'
import { MAT, PAT, matDef } from './palette'
import type { Rng } from './pen'

/** flat: a wall, a board, a lid. turned: made on a lathe. pipe: a pole, a rope, a wire. drawn: a flat shape cut out by hand. */
export type Form = 'flat' | 'turned' | 'pipe' | 'drawn'
export interface Painted {
  /** number of the paint and of the strip */ mat: number; pat: number
  /** strips: how high one row is, in metres. 0 for what repeats both ways */ row: number
  kind: 'strip' | 'course' | 'field' | 'plain'
  /** its paper lies on its side: boards that stand upright */ upright: boolean
  metal: boolean; glows: boolean; wood: boolean
}
type Family = 'wall' | 'pale' | 'wood' | 'stone' | 'metal' | 'cloth' | 'green' | 'glass'
const FAMILY: Record<string, Family> = {
  cream: 'pale', bone: 'pale', snow: 'pale', ice: 'pale', coral: 'wall', rose: 'wall', mustard: 'wall', mint: 'wall', teal: 'wall', brick: 'wall', plum: 'wall', violet: 'wall', lime: 'wall', red: 'wall', redDark: 'wall', navy: 'wall',
  sand: 'stone', stone: 'stone', rock: 'stone', wood: 'wood', iron: 'metal', steel: 'metal', copper: 'metal', silver: 'metal', gold: 'metal', cloth: 'cloth', leaf: 'green', moss: 'green', jade: 'green', bloom: 'green',
  pane: 'glass', lampGold: 'glass', lampCoral: 'glass', lampRose: 'glass', lampMint: 'glass', paneMint: 'glass', glass: 'glass', paneDark: 'glass',
}
/** what a family looks like on something big and flat, on something long and thin, turned, bent into a pipe, or cut out by hand */
const LOOKS: Record<Family, [big: PaintName, thin: PaintName, turned: PaintName, pipe: PaintName, drawn: PaintName]> = {
  wall: ['plaster', 'board', 'skin', 'skin', 'plaster'], pale: ['plaster', 'stone', 'skin', 'skin', 'plaster'], wood: ['planks', 'plank', 'plank', 'post', 'plank'], stone: ['plaster', 'stone', 'plaster', 'stone', 'plaster'],
  metal: ['metal', 'metal', 'metal', 'metal', 'metal'], cloth: ['cloth', 'cloth', 'cloth', 'cloth', 'cloth'], green: ['skin', 'skin', 'skin', 'skin', 'skin'], glass: ['skin', 'skin', 'skin', 'skin', 'skin'],
}
/** old patterns that are a painted strip of their own */
const SAME: Partial<Record<number, PaintName>> = { [PAT.cobble]: 'cobble', [PAT.tile]: 'tile', [PAT.scale]: 'tile', [PAT.ashlar]: 'blocks', [PAT.brick]: 'plaster', [PAT.azulejo]: 'plaster', [PAT.strata]: 'stone' }
/** and those that stay with the old shader until somebody paints them: stripes, lattices, painted tiles, letters, clouds, leaves with curls */
const STAYS = new Set<number>([PAT.lattice, PAT.stripe, PAT.bulbs, PAT.cloud, PAT.zigzag, PAT.moon, PAT.glyph, PAT.outline])

const nameOf = Object.fromEntries(Object.entries(MAT).map(([k, v]) => [v, k])), made = new Map<string, Painted | null>()
/** What something becomes. long and short: its sides in metres. like: the house has said itself which strip it wants. null: it stays as it is. */
export function become(mat: number, pat: number, long: number, short: number, form: Form, like: PaintName | null = null): Painted | null {
  const thin = form === 'flat' && short < 0.5 && long > short * 1.4, big = form !== 'flat' || !thin, key = `${mat} ${pat} ${thin ? 1 : 0} ${form} ${like}`, was = made.get(key); if (was !== undefined) return was
  const name = nameOf[mat]!, def = matDef(name), family = FAMILY[name]; let out: Painted | null = null
  if (pat === PAT.ink) out = { mat, pat: PLAIN, row: 0, kind: 'plain', upright: false, metal: false, glows: false, wood: false }
  else if ((like || !STAYS.has(pat)) && family && !def.litOnly && !def.darkOnly) {
    const [flat, narrow, turned, pipe, drawn] = LOOKS[family], staves = pat === PAT.ribs && family === 'wood', boards = staves || pat === PAT.plankV || pat === PAT.plankH, own = SAME[pat]
    const strip: PaintName = like ? like : boards ? (thin && form === 'flat' ? (family === 'wood' ? 'plank' : 'board') : family === 'wood' ? 'planks' : 'boards') : own && !(own === 'plaster' && form === 'turned') ? own : pat === PAT.pane ? 'skin' : form === 'turned' ? turned : form === 'pipe' ? pipe : form === 'drawn' ? drawn : big ? flat : narrow
    const d = defOf(strip); out = { mat, pat: PAINT[strip], row: d.kind === 'strip' ? TALL / d.rows : 0, kind: d.kind as Painted['kind'], upright: pat === PAT.plankV || (form === 'turned' && family === 'wood'), metal: strip === 'metal', glows: !!def.emit && strip === 'skin', wood: family === 'wood' }
  }
  made.set(key, out); return out
}
/** bare wood shows its pale inside where it was sawn */
let sawn = -1
export const sawnWood = (): number => (sawn < 0 ? (sawn = paint('cut')) : sawn)

/** Where a mark lies on a wall w wide and h high: x and y of the place it is held by, from the wall's lower left corner. */
export type Spot = [name: MarkName, x: number, y: number, size: number, flip: boolean, k: number]
/** What years of rain and salt leave on an old wall: plaster falls off at the corners and shows a few bricks, dirt runs down from the ledge above and gathers in the lower corners, now and then a crack. The same wall always gets the same. */
export function weather(r: Rng, w: number, h: number): Spot[] {
  const out: Spot[] = []; if (w < 1.3 || h < 1.1) return out
  for (let i = 0, n = Math.max(1, Math.min(4, Math.round((w * h) / 6))); i < n; i++) { // small patches near the ends of the wall, the middle stays calm
    const name: MarkName = r.chance(0.72) ? 'bricks' : 'flake', s = r.range(0.95, 1.55), hw = (MARKS[name].at[2] * s) / 2, hh = (MARKS[name].at[3] * s) / 2, in_ = r.range(0, 0.14 * w); if (w < hw * 2.2 || h < hh * 2.2) continue
    out.push([name, (i + (w > 4 ? 0 : 1)) % 2 ? w - hw - in_ : hw + in_, r.range(hh, h - hh), s, r.chance(0.5), r.range(0.8, 1)])
  }
  for (let x = r.range(0.4, 1.4); x < w - 0.6; x += r.range(1.1, 2.6)) { const s = r.range(0.8, 1.5); if (x > 0.625 * s && x < w - 0.625 * s) out.push(['sill', x, h - 0.02, s, r.chance(0.5), r.range(0.55, 0.95)]) }
  out.push(['corner', 0, 0, r.range(0.9, 1.6), false, 0.9], ['corner', w, 0, r.range(0.9, 1.6), true, 0.9])
  if (r.chance(0.55)) out.push([r.chance(0.5) ? 'crack' : 'crack2', r.range(0.25, 0.75) * w, h - 0.05, r.range(0.8, 1.1), r.chance(0.5), 1])
  return out
}
