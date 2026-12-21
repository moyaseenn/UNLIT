/** The small games that come before writing. Each one meets the new idea with the hands. */
import type { Opener } from '../../content/town'
import { fill, dialsOf } from '../dials'
import type { Scene } from '../scene'
import { carry } from './carry'
import { leap } from './leap'
import { set } from './set'
import { toy } from './toy'

/** The program on the wall while the game is played. */
export const codeOf = (o: Opener): string => (o.kind === 'toy' ? fill(o.code, dialsOf(o.code).map(d => d.start)) : o.kind === 'carry' || o.kind === 'leap' ? o.code : '')

/** False when it went badly enough that a hint should come without being asked for. */
export async function play(s: Scene, o: Opener): Promise<boolean> {
  switch (o.kind) {
    case 'carry':
      return carry(s, o)
    case 'leap':
      return leap(s, o)
    case 'toy':
      return toy(s, o)
    case 'set':
      return set(s, o)
    case 'none':
      return true
  }
}
