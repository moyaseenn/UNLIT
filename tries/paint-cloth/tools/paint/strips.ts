// What is on our shared sheets, and who paints every strip. A strip is 5 m long and meets itself at its ends.
// Names, kinds and rows stand in src/render/paint/names.ts, which the game reads too. One file for each kind of material, all of them paint with hand.ts. How a material has to look: docs/ART.md, 5.
import { STRIPS, type StripDef } from '../../src/render/paint/names.ts'
import type { Paper } from './paper.ts'
import { edges, foot, marks } from './marks.ts'
import { endWood, plank, post } from './wood.ts'
import { board, endPaint } from './coat.ts'
import { endMetal, metal } from './iron.ts'
import { blocks, brick, cobble, endStone, plaster, stone } from './stone.ts'
import { cloth, endCloth, lace, leather, rope, skin, weave } from './cloth.ts'
import { tile } from './tile.ts'
import { leaves } from './leaves.ts'

export const K = 204.8, W = 1024, H = 256
/** one dot of the writing camera's picture, in metres */
export const D = 1 / 80
export interface Strip extends StripDef { paint: (p: Paper, row: number, seed: string) => void }

const how: Record<string, (p: Paper, row: number, seed: string) => void> = {
  plank, post, board, stone, blocks, cobble, tile, plaster, brick, metal, skin, leather, rope, cloth, weave,
  endWood, endPaint, endStone, endMetal, endCloth, edge: edges, marks, foot, leaf: leaves, lace,
}
export const strips: Strip[] = STRIPS.map(d => ({ ...d, paint: how[d.name]! }))
