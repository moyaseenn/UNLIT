/**
 * What a player has done, as far as the street needs to know it. The game talks
 * to this and never to the save files, so the two can change apart.
 */
import type { Stand } from '../play/player'
import type { StepName } from '../stage/spec'
import type { Shape } from '../world/shape'

export interface Book {
  /** how far a house is alight, whoever did it: 0 dark, 1 to 3 floors, 5 all of it with the beacon */
  level(building: string): number
  /** how far this player has written it. What the other one lit is alight here too, but nobody learns from somebody else's program */
  mine(building: string): number
  /** a light went on */
  win(building: string, climb: number, answer: Shape | null, code: string): void
  /** the answers standing on a building */
  answers(building: string): (Shape | null)[]
  draft(id: string): string | null
  keep(id: string, code: string): void
  seen(what: string): boolean
  see(what: string): void
  /** the other player won this light, so it goes on here too */
  share(building: string, climb: number, answer: Shape | null): void
  /** Great Moths, by the name of their gate: 'saltwick-1' */
  beaten(gate: string): boolean
  beat(gate: string): void
  /** the houses on this island where somebody waits tonight with an old problem in a new dress, and which one it is */
  visitors(island: string): { building: string; step: StepName }[]
  /** that visitor went home happy */
  helped(building: string, step: StepName, code: string): void
  /** where the player stopped last time */
  stand(): Stand | null
  rest(stand: Stand): void
}

/** A building site (src/content/builds) has no floors: `build-65-1` is its program, `build-65-1/at` how many pieces of it are done, and 'all' when the last wish holds too. */
export const isSite = (id: string): boolean => id.startsWith('build-')
export const siteLevel = (at: string | null): number => (at === 'all' ? 5 : Math.min(3, Number(at) || 0))

/** Lasts as long as the page is open. */
export class Scratch implements Book {
  private levels = new Map<string, number>()
  private own = new Map<string, number>()
  private shapes = new Map<string, (Shape | null)[]>()
  private drafts = new Map<string, string>()
  private beats = new Set<string>()
  private gates = new Set<string>()
  private spot: Stand | null = null
  level(b: string): number { return isSite(b) ? siteLevel(this.draft(`${b}/at`)) : (this.levels.get(b) ?? 0) }
  mine(b: string): number { return isSite(b) ? this.level(b) : (this.own.get(b) ?? 0) }
  win(b: string, climb: number, answer: Shape | null): void { this.own.set(b, Math.max(this.mine(b), climb === 3 ? 5 : climb + 1)); this.share(b, climb, answer) }
  share(b: string, climb: number, answer: Shape | null): void {
    this.levels.set(b, Math.max(this.level(b), climb === 3 ? 5 : climb + 1))
    const all = this.shapes.get(b) ?? [null, null, null, null]; all[climb] = answer; this.shapes.set(b, all)
  }
  answers(b: string): (Shape | null)[] { return this.shapes.get(b) ?? [] }
  draft(id: string): string | null { return this.drafts.get(id) ?? null }
  keep(id: string, code: string): void { this.drafts.set(id, code) }
  seen(what: string): boolean { return this.beats.has(what) }
  see(what: string): void { this.beats.add(what) }
  beaten(gate: string): boolean { return this.gates.has(gate) }
  beat(gate: string): void { this.gates.add(gate) }
  visitors(): { building: string; step: StepName }[] { return [] }
  helped(): void {}
  stand(): Stand | null { return this.spot }
  rest(stand: Stand): void { this.spot = stand }
}
