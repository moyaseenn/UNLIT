/** The book that stays: everything a player has done, written into the save as it happens. */
import type { Keeper } from '../play/save'
import {
  beatGate, buildingOf, carryOver, draftOf, dueTonight, hangSign, hasSeen, seeBeat, signOf, standAt, typeDraft, win,
  type LightId, type Stand, type Step,
} from '../play/progress'
import { CITY, streetId } from '../play/streets'
import type { IslandId } from '../content/town'
import type { StepName } from '../stage/spec'
import type { Shape } from '../world/shape'
import type { Book } from './book'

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

export class Kept implements Book {
  constructor(readonly keeper: Keeper) {}
  private get me() { return this.keeper.player() }

  level(building: string): number {
    const { lights } = buildingOf(this.me, building)
    return lights.beacon ? 5 : !lights[0] ? 0 : !lights[1] ? 1 : !lights[2] ? 2 : 3
  }
  mine(building: string): number {
    const { lights } = buildingOf(this.me, building), own = (light: LightId): boolean => !!lights[light] && lights[light].how !== 'code'
    return own('beacon') ? 5 : !own(0) ? 0 : !own(1) ? 1 : !own(2) ? 2 : 3
  }
  win(building: string, climb: number, answer: Shape | null): void {
    const step = { building, light: CLIMBS[climb]! }
    if (answer) this.keeper.change((p, at) => hangSign(p, step, answer, at))
    this.keeper.change((p, at) => win(p, step, null, at))
  }
  /** The other one of the two won this light: it is on here as well, with their words on the wall. */
  share(building: string, climb: number, answer: Shape | null): void {
    const step = { building, light: CLIMBS[climb]! }
    if (answer) this.keeper.change((p, at) => hangSign(p, step, answer, at))
    this.keeper.change((p, at) => carryOver(p, { lights: [step], gates: [] }, at))
  }
  answers(building: string): (Shape | null)[] { return CLIMBS.map(light => signOf(this.me, { building, light })) }
  draft(id: string): string | null { const step = stepOf(id); return (step && draftOf(this.me, step)?.code) ?? null }
  keep(id: string, code: string): void { const step = stepOf(id); if (step) this.keeper.change((p, at) => typeDraft(p, step, { code }, at)) }
  seen(what: string): boolean { return hasSeen(this.me, what) }
  see(what: string): void { if (!this.seen(what)) this.keeper.change((p, at) => seeBeat(p, what, at)) }
  beaten(gate: string): boolean { return this.me.gates[streetOf(gate)] !== undefined }
  beat(gate: string): void { this.keeper.change((p, at) => beatGate(p, CITY, streetOf(gate), at, [])) }
  visitors(island: string): { building: string; step: StepName }[] {
    return dueTonight(this.me, CITY, Date.now() + LATER, island as IslandId).flatMap(d => { const step = RETURNS[d.light]; return step && this.mine(d.building) >= 5 ? [{ building: d.building, step }] : [] })
  }
  helped(building: string, step: StepName): void { this.keeper.change((p, at) => win(p, { building, light: STEPS[step]! }, null, LATER ? { ...at, now: at.now + LATER } : at)) }
  stand(): Stand | null { return this.me.stand?.v ?? null }
  rest(stand: Stand): void { this.keeper.change((p, at) => standAt(p, stand, at)) }
}
