/** Who gets modelled how: the people drawn by hand, and everybody else. */
import type { OwnerLook } from '../../content/town'
import type { Model } from './model'
import type { Fine } from './parts'
import { bo } from './stars/bo'
import { dov } from './stars/dov'
import { marisol } from './stars/marisol'
import { nura } from './stars/nura'
import { tomasz } from './stars/tomasz'
import { wen } from './stars/wen'

export type { Model }
export function modelOf(look: OwnerLook, _seed: number, fine: Fine): Model {
  if (look.build === 'tall' && look.head === 'hat') return dov(fine)
  if (look.build === 'child') return wen(fine)
  if (look.build === 'round') return tomasz(fine)
  if (look.build === 'broad') return marisol(fine)
  if (look.build === 'small') return bo(fine)
  return nura(fine)
}
