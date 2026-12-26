/** The book that stays: everything a player has done, written into the save as it happens. */
import type { Keeper } from '../play/save'
import {
  beatGate, buildingOf, draftOf, dueTonight, hangSign, hasSeen, keepPiece, pieceOf, seeBeat, signOf, standAt, typeDraft, win,
  type LightId, type Stand, type Step,
} from '../play/progress'
import { CITY, streetId } from '../play/streets'
import type { IslandId } from '../content/town'
import type { StepName } from '../stage/spec'
import type { Shape } from '../world/shape'
import { isSite, siteLevel, type Book } from './book'

const STEPS: Record<string, LightId> = { floor0: 0, floor1: 1, floor2: 2, beacon: 'beacon', return0: 'copper', return1: 'silver', return2: 'gold' }
const CLIMBS: readonly LightId[] = [0, 1, 2, 'beacon']
const RETURNS: Partial<Record<LightId, StepName>> = { copper: 'return0', silver: 'return1', gold: 'return2' }
/** ?later=3 is three days from now, to see who comes back */
const LATER = (Number(new URLSearchParams(location.search).get('later')) || 0) * 86_400_000

/** '65-strings/floor0' is the first light of the Radio Tower. */
function stepOf(id: string): Step | null {
  const [building, step] = id.split('/'), light = STEPS[step ?? '']
  return building && light !== undefined ? { building, light } : null
}
/** The world calls the first gate of Saltwick 'saltwick-1', the save calls its district 'saltwick/0'. */
const streetOf = (gate: string): string => { const [, island = gate, n = '1'] = /^(.+)-(\d+)$/.exec(gate) ?? []; return streetId(island as IslandId, Number(n) - 1) }

/**
 * Until December 25 a gate that the other one of us opened was written down here as if it had been won here. This one was handed over that way, and nobody ever fought for it (Mo, 32: "my sister
 * never went against the moth"). Copies of a save are joined and never lose anything, so it can't be taken out again. It counts as soon as its moth is really beaten, because that leaves a mark of its own (beat).
 */
const HANDED = new Set(['b2d3iu49 saltwick/0'])

export class Kept implements Book {
  constructor(readonly keeper: Keeper) {}
  private get me() { return this.keeper.player() }

  /** Only what this player wrote burns. Saves from before the evening of December 24, 2026 also hold lights of the other one ('code'), and those are dark here. */
  level(building: string): number { return isSite(building) ? siteLevel(this.draft(`${building}/at`)) : this.mine(building) }
  mine(building: string): number {
    if (isSite(building)) return this.level(building)
    const { lights } = buildingOf(this.me, building), own = (light: LightId): boolean => !!lights[light] && lights[light].how !== 'code'
    return own('beacon') ? 5 : !own(0) ? 0 : !own(1) ? 1 : !own(2) ? 2 : 3
  }
  win(building: string, climb: number, answer: Shape | null): void {
    const step = { building, light: CLIMBS[climb]! }
    if (answer) this.keeper.change((p, at) => hangSign(p, step, answer, at))
    this.keeper.change((p, at) => win(p, step, null, at))
  }
  /** The other one has lit this one too, so the words of both hang there. A light of ours never comes from them. */
  share(building: string, climb: number, answer: Shape | null): void {
    if (answer && climb < this.level(building)) this.keeper.change((p, at) => hangSign(p, { building, light: CLIMBS[climb]! }, answer, at))
  }
  answers(building: string): (Shape | null)[] { return CLIMBS.map(light => signOf(this.me, { building, light })) }
  draft(id: string): string | null { if (isSite(id)) return this.piece(id); const step = stepOf(id); return (step && draftOf(this.me, step)?.code) ?? null }
  /** A whole program is a piece of the player's own, and every step of it that is done or said is a beat. Neither is new to an old save. */
  private piece(id: string): string | null {
    const [site, what] = id.split('/')
    if (!what) return pieceOf(this.me, id)?.code ?? null
    if (what !== 'at') return this.seen(id) ? (pieceOf(this.me, id.replace('/', '-'))?.code ?? '') : null
    if (this.seen(`${site}/all`)) return 'all'
    let n = 0; while (this.seen(`${site}/done${n + 1}`)) n++; return n ? String(n) : null
  }
  keep(id: string, code: string): void {
    if (isSite(id)) {
      const [site, what] = id.split('/')
      if (what === 'at') { if (code !== '0') this.see(code === 'all' ? `${site}/all` : `${site}/done${code}`); return }
      if (what) this.see(id)
      this.keeper.change((p, at) => keepPiece(p, id.replace('/', '-'), { name: '', code }, at)); return
    }
    const step = stepOf(id); if (step) this.keeper.change((p, at) => typeDraft(p, step, { code }, at))
  }
  seen(what: string): boolean { return hasSeen(this.me, what) }
  see(what: string): void { if (!this.seen(what)) this.keeper.change((p, at) => seeBeat(p, what, at)) }
  beaten(gate: string): boolean { const p = this.me, street = streetOf(gate); return p.gates[street] !== undefined && (!HANDED.has(`${p.id} ${street}`) || hasSeen(p, `moth:${street}`)) }
  beat(gate: string): void { this.see(`moth:${streetOf(gate)}`); this.keeper.change((p, at) => beatGate(p, CITY, streetOf(gate), at, [])) }
  visitors(island: string): { building: string; step: StepName }[] {
    return dueTonight(this.me, CITY, Date.now() + LATER, island as IslandId).flatMap(d => { const step = RETURNS[d.light]; return step && this.mine(d.building) >= 5 ? [{ building: d.building, step }] : [] })
  }
  helped(building: string, step: StepName): void { this.keeper.change((p, at) => win(p, { building, light: STEPS[step]! }, null, LATER ? { ...at, now: at.now + LATER } : at)) }
  stand(): Stand | null { return this.me.stand?.v ?? null }
  rest(stand: Stand): void { this.keeper.change((p, at) => standAt(p, stand, at)) }
}
