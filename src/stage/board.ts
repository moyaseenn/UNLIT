/**
 * The front of the building, as far as the stage needs to know it. The world
 * draws it with real ledges; the bench draws it flat. Rows and columns are those
 * of the shape (src/world/shape.ts), so both agree on where a letter stands.
 */
import type { Shape } from '../world/shape'

export interface Cell {
  row: number
  col: number
}

export interface Board {
  /** the answer the town is waiting for, hanging there dark. after: only in so many seconds, when the lanterns with tonight's values have turned: the sign never knows a word before they do */
  want(shape: Shape | null, after?: number): void
  /** what the program has said so far, over the goal. goal: what it should say, when nobody has told that before. after: as above. halted: it stopped there, and says nothing more */
  got(shape: Shape | null, goal?: Shape, after?: number, halted?: boolean): void
  /** all that is going to be said: its longest line, how many lines, and all its letters. So nothing changes its size while the program runs */
  room?(cols: number, lines: number, letters: number): void
  /** where a letter or a block stands on the screen, in CSS pixels. It need not exist yet */
  spot(row: number, col: number): { x: number; y: number }
  /** none of them is turning any more */
  still?(): boolean
  /**
   * Something big in the street says or plays what is printed itself: every line, counted from 0, at the moment it's there, and the program waits for it.
   * `stands`: everything printed so far is simply there, for stepping through by hand.
   */
  heard?(line: string, n: number): Promise<void>
  /** and somebody has typed this into it. It comes back when they have said it */
  asked?(reply: string): Promise<void>
  stands?(screen: string): void
  /** on the lower beam of the sign, right over this one: the flame's light falls on it from there. null when they don't hang under a sign */
  over?(row: number, col: number): { x: number; y: number } | null
  /** how far down on the page it reaches while it hangs small under a sign, null while nothing hangs there */
  readonly low?: number | null
  /** what the boards say, or will in a moment, whoever hung it there: a job, a small game, or a program with numbers of somebody's own */
  readonly shown?: Shape | null
  /** right at last: it turns solid. false takes the light away again */
  solid(on: boolean): void
  /** a moth sits down on one of them, or leaves */
  moth(at: Cell | null): void
  /** which one is under this point */
  at(x: number, y: number): Cell | null
  /** brighten one, to show where a thread of light starts */
  touch(at: Cell | null): void
}
