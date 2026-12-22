/**
 * Two laptops in the same city. This is the file the rest of the game imports.
 *
 *   const code = makeCode()                       // "amber-otter-47", read it out loud
 *   const link = openRoom(code, { name, look })   // the same on the other laptop, with readCode(typed)
 *   link.onPeer(peers => ...)                     // who is here
 *   link.send('~pos', [x, y, z, turn])            // ten times a second
 *   link.on('~pos', (at, from) => ...)
 *
 * What to know when using it:
 * - The first character of a type says how it travels. '~pos' is quick and may get
 *   lost. '=code' is the newest state of something: it always gets there, and people
 *   who arrive later are given it too. 'wave' has no mark: it arrives exactly once, in
 *   order, even when the connection drops for up to a minute.
 * - Peer.since changes when somebody reloads their page. Their game has forgotten the
 *   messages of before, so that is the moment to tell them again (match.ts and '='
 *   messages already do).
 * - Data from the other side is plain JSON of a sensible size, and nothing more is
 *   promised. Pass a check as third argument to on() when the shape matters. Names and
 *   looks are safe to show; everything else is text for textContent or the editor.
 * - Nothing in here throws after openRoom() has returned, and a listener that throws
 *   hurts nobody else.
 */
import type { Check } from './check'
import { readPlace } from './code'
import { direct, type DirectOptions } from './direct'
import { byHub, hubOfThisPage } from './hub'
import type { Trouble } from './line'
import { Talk, newId } from './talk'
import { isId, type Look } from './wire'

export { makeCode, misread, readCode, readPlace } from './code'
export type { Trouble } from './line'
export type { Look } from './wire'

/**
 * joining   looking for the way out, no matchmaker has answered yet
 * waiting   the room is open and nobody else is in it
 * together  at least one other person is here
 * lost      somebody was here a moment ago and will probably be right back
 */
export type LinkState = 'joining' | 'waiting' | 'together' | 'lost'

export interface Hello {
  name: string
  /** small words by small names, for instance { coat: 'amber', hat: 'none' } */
  look: Look
  /** the id in their save, so that somebody whose browser crashed is known to be the same person */
  player?: string
}

export interface Peer {
  /** this open game of theirs; it survives a reload */
  readonly id: string
  /** Hello.player, or '' */
  readonly player: string
  readonly name: string
  readonly look: Look
  /** the connection to them is down, and we are waiting for them */
  readonly away: boolean
  /** there and back again, in milliseconds, once it is known */
  readonly ms: number | null
  /** when this page of theirs arrived, on our clock */
  readonly since: number
}

export interface Link {
  readonly code: string
  /** my id in this room. Ask when it is needed: it changes if the browser made a copy of this tab. */
  readonly me: string
  /** me, as the others see me */
  self(): Peer
  /** everybody else, sorted by id, so all laptops have them in the same order */
  peers(): Peer[]
  /** to one person, or to everybody else */
  send<T>(type: string, data: T, to?: string): void
  /** check (see check.ts) turns raw data into what fn expects, or into undefined to have it ignored */
  on<T>(type: string, fn: (data: T, from: string) => void, check?: Check<T>): () => void
  /** called right away, and whenever somebody comes, goes, drops, returns or changes their coat */
  onPeer(fn: (peers: Peer[]) => void): () => void
  state(): LinkState
  /** called right away, and on every change */
  onState(fn: (state: LinkState, trouble: Trouble | null) => void): () => void
  /** what stands in the way while nobody else is here, if anything is known. It goes on trying by itself. */
  trouble(): Trouble | null
  /** there and back again to the slowest person here, in milliseconds */
  latency(): number | null
  /** this laptop's clock in milliseconds, the one offset() compares with */
  clock(): number
  /**
   * How far their clock is ahead of ours: a moment of theirs minus this is the same
   * moment here. Known by the time the first message of theirs reaches a listener.
   */
  offset(id: string): number
  /** a new name or a new coat */
  hello(change: Partial<Hello>): void
  leave(): void
}

const SEAT = 'unlit/seat'

/** This tab's id. It lives as long as the tab, so a reload comes back as the same person. */
function seat(): string {
  try {
    const kept = sessionStorage.getItem(SEAT)
    if (isId(kept)) return kept
  } catch { /* storage is off: every load is somebody new, which works too */ }
  return keepSeat(newId())
}

function keepSeat(id: string): string {
  try { sessionStorage.setItem(SEAT, id) } catch { /* see above */ }
  return id
}

/**
 * Walks into the room behind a code, or behind an address and a code when a laptop on
 * the same Wi-Fi runs tools/host.mjs ("192.168.1.23/amber-otter-47"). Ask readPlace()
 * or readCode() first: this throws when it cannot be a code at all.
 */
export function openRoom(typed: string, hello: Hello, options: DirectOptions = {}): Link {
  const place = readPlace(typed)
  if (!place) throw new TypeError('not a room code')
  const hub = place.hub ?? hubOfThisPage()
  const carries = hub ? [byHub(hub)] : [direct('nostr', options), direct('mqtt', options)]
  return new Talk(place.code, hello, carries, { id: seat(), keepId: keepSeat })
}
