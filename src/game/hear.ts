/** What feet sound like. The world says what happened, this says what it is made of. */
import { sound, type Ground } from '../audio'
import type { Ledge, Motion } from '../move/body'

function ground(l: Ledge): Ground {
  if (l.stone) return 'stone'
  if (l.bounce) return 'cloth'
  if (l.id.startsWith('lift')) return 'metal'
  if (l.id.startsWith('t')) return 'plank'
  return l.id.startsWith('k') || l.id.startsWith('x') ? 'plank' : 'pane'
}

export function hear(motions: readonly Motion[]): void {
  for (const m of motions) {
    if (m.k === 'step') sound.play('step', { ground: ground(m.ledge) })
    else if (m.k === 'jump') sound.play('jump')
    else if (m.k === 'land') sound.play('land', { ground: ground(m.ledge), force: Math.min(1, m.speed / 19) })
    else if (m.k === 'bounce') sound.play('bounce')
    else if (m.k === 'through' || m.k === 'dropped') sound.play('fall', { gain: m.k === 'dropped' ? 1.3 : 0.7 })
    else if (m.k === 'rope' || m.k === 'line') sound.play('swing')
    else if (m.k === 'mantle') sound.play('ladder', { n: 0 })
  }
}
