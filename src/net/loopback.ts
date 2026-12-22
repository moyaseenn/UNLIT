/**
 * A room without a network: everybody in it lives in this page.
 *
 * It runs the very same conversation as the real thing (talk.ts), only over timers
 * instead of WebRTC. Tests use it to be cruel in a repeatable way (slow, lossy, cut off
 * in the middle of a message, clocks that disagree), and ghost.ts uses it to let
 * somebody race against a recording.
 */
import type { Carry, Ear, Line } from './line'
import type { Hello, Link } from './room'
import { Talk, type TalkOptions } from './talk'

export interface HallOptions {
  /** one way, in milliseconds */
  delay?: number
  /** up to this much more, at random */
  jitter?: number
  /** how many of the messages on the fast path vanish, 0 to 1 */
  loss?: number
  random?: () => number
}

export interface Hall {
  /** The way in for something other than the usual conversation. */
  readonly carry: Carry
  /** Walks in. Everybody with the same code meets everybody else. */
  join(code: string, hello: Hello, options?: TalkOptions): Link
  /** The connection between everybody dies, as when a router restarts. */
  cut(): void
  /** ...and is back. */
  mend(): void
}

interface Guest {
  readonly code: string
  readonly answer: (line: Line) => Ear
  readonly ends: Set<() => void>
}

export function hall(options: HallOptions = {}): Hall {
  const { delay = 0, jitter = 0, loss = 0, random = Math.random } = options
  const guests = new Set<Guest>()
  let works = true

  function connect(a: Guest, b: Guest): void {
    let open = true
    const ears: { a?: Ear; b?: Ear } = {}
    const hangUp = () => {
      if (!open) return
      open = false
      a.ends.delete(hangUp)
      b.ends.delete(hangUp)
      // Not in the middle of whatever the caller is doing, just like a real one.
      queueMicrotask(() => { ears.a?.gone(); ears.b?.gone() })
    }
    const lineTo = (end: 'a' | 'b'): Line => {
      let last = 0
      return {
        send(text) {
          // Never before the one that was sent before it: this path keeps its order.
          const at = last = Math.max(last, performance.now() + delay + random() * jitter)
          setTimeout(() => { if (open) ears[end]?.hear(text) }, at - performance.now())
        },
        fast(text) {
          if (random() >= loss) setTimeout(() => { if (open) ears[end]?.hear(text) }, delay + random() * jitter)
        },
        hangUp() {
          if (!open) return
          hangUp()
          // Whoever is only being hung up on calls back.
          setTimeout(() => { if (works && guests.has(a) && guests.has(b)) connect(a, b) }, 500)
        },
      }
    }
    a.ends.add(hangUp)
    b.ends.add(hangUp)
    ears.a = a.answer(lineTo('b'))
    ears.b = b.answer(lineTo('a'))
  }

  const meetAll = (guest: Guest) => {
    for (const other of guests) if (other !== guest && other.code === guest.code) connect(guest, other)
  }
  const carry: Carry = (code, caller) => {
    const guest: Guest = { code, answer: line => caller.met(line), ends: new Set() }
    let here = true
    // Later, as every real carrier would be.
    setTimeout(() => {
      if (!here) return
      caller.ready()
      if (works) meetAll(guest)
      guests.add(guest)
    }, delay)
    return {
      close() {
        here = false
        guests.delete(guest)
        for (const hangUp of [...guest.ends]) hangUp()
      },
    }
  }

  return {
    carry,
    join: (code, hello, talkOptions) => new Talk(code, hello, [carry], talkOptions),
    cut() {
      works = false
      for (const guest of guests) for (const hangUp of [...guest.ends]) hangUp()
    },
    mend() {
      works = true
      const met = new Set<Guest>()
      for (const guest of guests) {
        for (const other of met) if (other.code === guest.code) connect(guest, other)
        met.add(guest)
      }
    },
  }
}
