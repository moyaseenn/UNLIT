/** The small games that come before writing. Each one meets the new idea with the hands. */
import type { Opener } from '../../content/town'
import type { Lang } from '../../engine/types'
import { fill, dialsOf } from '../dials'
import type { Scene } from '../scene'
import { openFrame } from '../spec'
import { argue, wall } from './argue'
import { carry } from './carry'
import { leap } from './leap'
import { point } from './point'
import { set } from './set'
import { toy } from './toy'

/** The program on the wall while the game is played. */
export function codeOf(o: Opener, lang: Lang = 'python'): string {
  if (o.kind === 'toy') return fill(o.code, dialsOf(o.code).map(d => d.start))
  if (o.kind === 'argue') return openFrame(wall(o, lang)).code
  return 'code' in o ? o.code : ''
}

/** False when it went badly enough that a hint should come without being asked for. */
export async function play(s: Scene, o: Opener): Promise<boolean> {
  switch (o.kind) {
    case 'carry':
      return carry(s, o)
    case 'leap':
      return leap(s, o)
    case 'argue':
      return argue(s, o)
    case 'point':
      return point(s, o)
    case 'toy':
      return toy(s, o)
    case 'set':
      return set(s, o)
    case 'none':
      return true
  }
}
