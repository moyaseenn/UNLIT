/**
 * Two days after a house is all alight, somebody stands at its door with the same idea in a new dress, then again after
 * five and twelve days. That's what makes it stay in your head (docs/LEARNING.md). When and who is worked out in
 * src/play/progress.ts, at most three an evening; this only hangs it in the street.
 */
import { places } from '../content/town/all'
import { enter } from './door'
import type { Game } from './game'

export function visits(g: Game): void {
  const w = g.world, lots = w.island.lots
  for (const { building, step } of g.book.visitors(w.island.id)) {
    const i = lots.findIndex(l => l.id === building); if (i < 0 || !places.get(building)) continue
    const l = w.lot(i), owner = w.places[i]?.owner
    // whoever lives there comes out and waves until you have been
    const wave = g.each(() => { const o = owner ?? w.places[i]?.owner; if (o && !g.busy && o.pose === 'idle' && Math.abs(w.body.x - l.s) < 14) o.pose = 'beckon' })
    const off = g.spot({
      id: `visit ${building}`, label: `Help ${places.get(building)!.owner.name} again`,
      near: () => w.level(i) >= 5 && Math.abs(w.body.x - l.s) < 2.6 && Math.abs(w.body.y - l.y) < 1.2,
      at: () => { const o = w.places[i]?.owner; return o ? [o.at.x, o.at.y + o.tall + 0.7, o.at.z] : w.out(l, 0, 2.6, 1) },
      go: () => { if (!g.busy) void enter(g, i, 0, step).then(how => { if (how === 'lit') { off(); wave(); const o = w.places[i]?.owner; if (o) o.pose = 'cheer' } }) },
    })
  }
}
