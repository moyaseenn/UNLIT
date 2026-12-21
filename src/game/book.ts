/**
 * What a player has done, as far as the street needs to know it. The game talks
 * to this and never to the save files, so the two can change apart.
 */
import type { Shape } from '../world/shape'

export interface Book {
  /** 0 dark, 1 to 3 floors, 5 all of it with the beacon */
  level(building: string): number
  /** a light went on */
  win(building: string, climb: number, answer: Shape | null, code: string): void
  /** the answers standing on a building */
  answers(building: string): (Shape | null)[]
  draft(id: string): string | null
  keep(id: string, code: string): void
  seen(what: string): boolean
  see(what: string): void
}

/** Lasts as long as the page is open. */
export class Scratch implements Book {
  private levels = new Map<string, number>()
  private shapes = new Map<string, (Shape | null)[]>()
  private drafts = new Map<string, string>()
  private beats = new Set<string>()
  level(b: string): number { return this.levels.get(b) ?? 0 }
  win(b: string, climb: number, answer: Shape | null): void {
    this.levels.set(b, Math.max(this.level(b), climb === 3 ? 5 : climb + 1))
    const all = this.shapes.get(b) ?? [null, null, null, null]; all[climb] = answer; this.shapes.set(b, all)
  }
  answers(b: string): (Shape | null)[] { return this.shapes.get(b) ?? [] }
  draft(id: string): string | null { return this.drafts.get(id) ?? null }
  keep(id: string, code: string): void { this.drafts.set(id, code) }
  seen(what: string): boolean { return this.beats.has(what) }
  see(what: string): void { this.beats.add(what) }
}
