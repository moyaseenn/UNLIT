/**
 * The seam between what two laptops say (talk.ts) and how it gets there.
 *
 * A Carrier finds the other pages that know the code and reports each connection
 * as a Line. There are three: straight from browser to browser (direct.ts), through
 * a script on the same Wi-Fi (hub.ts), and no network at all (loopback.ts).
 */

/** Something is in the way that a person can do something about. */
export type Trouble =
  /** nothing out there answers: no internet, or a network that blocks the matchmakers */
  | 'offline'
  /** the other laptop was found, but the networks in between let nothing through */
  | 'blocked'
  /** four people are in this room already */
  | 'full'
  /** the other laptop runs a version of the game that speaks differently */
  | 'version'

/** One open connection to one other page. Neither way of sending ever throws. */
export interface Line {
  /** everything arrives, in order, as long as the line lasts */
  send(text: string): void
  /** may get lost, and is not even tried while the line is busy */
  fast(text: string): void
  hangUp(): void
}

/** Who listens at this end of a line. */
export interface Ear {
  hear(text: unknown): void
  /** the line is dead; nothing more will come */
  gone(): void
}

/** The room, as a carrier sees it. */
export interface Caller {
  /** the outside world answers: from here on, waiting means waiting for a person */
  ready(): void
  met(line: Line): Ear
  trouble(kind: Trouble): void
}

export interface Carrier {
  close(): void
}

export type Carry = (code: string, caller: Caller) => Carrier
