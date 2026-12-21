/**
 * What somebody who builds a house for this town has to hand in: one drawing,
 * and whatever moves on it once it is lit. See lot.ts for where the ledges,
 * the door and the free wall have to be.
 */
import type { Group } from 'three'
import type { Kit } from './kit'
import type { Pen, V3 } from './pen'

/** A part that moves by itself once its light is on. */
export interface Move {
  /** where its own zero sits, in the building's metres */
  at: V3
  draw(p: Pen): void
  /** t: seconds since the light reached it. While it is dark this is always 0. */
  move(g: Group, t: number): void
}

export interface Front {
  draw(k: Kit, name: string): void
  moves?: Move[]
}
