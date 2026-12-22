/**
 * Racing somebody who is not there: a run that was recorded, played back as a person.
 *
 *   const tape = new Recorder(link, match)         // when a match starts
 *   tape.note('~pos', { t, v })                    // beside every link.send() worth repeating
 *   const run = tape.finish()                      // plain data: keep it, or send it to the other laptop
 *
 *   const link = ghost(run, { name, look })        // later: a Link like any other
 *   matches(link).start(run.game, run.setup, { seed: run.seed })
 *
 * The ghost is a real second player in a room without a network, so nothing else in
 * the game has to know that it is one. It joins the match it was recorded in, does
 * what was done then at the times it was done, and never waits for anybody.
 */
import { anything, list, num, shape, text, whole, type Check } from './check'
import { hall } from './loopback'
import { matches, type Match } from './match'
import type { Hello, Link, Look } from './room'
import { cleanLook, cleanName } from './wire'

interface Moment {
  /** milliseconds since the start */
  readonly at: number
  /** what kind of act, or which message type */
  readonly kind: string
  readonly data: unknown
}

export interface Tape {
  readonly name: string
  readonly look: Look
  readonly game: string
  readonly seed: number
  readonly setup: unknown
  /** what they did in the match */
  readonly acts: readonly Moment[]
  /** what they sent beside it, such as where they were */
  readonly notes: readonly Moment[]
}

const HOUR = 3_600_000
const moments = list(shape<Moment>({ at: num(-HOUR, HOUR), kind: text(32), data: anything }), 20_000)

/** For a tape that came from the other laptop, or out of an old save. */
export const isTape: Check<Tape> = shape<Tape>({
  name: raw => cleanName(raw), look: raw => cleanLook(raw), game: text(64), seed: whole(0, 0xffffffff), setup: anything,
  acts: moments, notes: moments,
})

export class Recorder {
  private readonly notes: Moment[] = []

  constructor(private readonly link: Link, private readonly match: Match) {}

  /** A field called t is taken for a moment on our clock, and will be one on the ghost's clock when it is played. */
  note(type: string, data: unknown): void {
    this.notes.push({ at: this.match.now(), kind: type, data: moved(data, this.match.now() - this.link.clock()) })
  }

  finish(): Tape {
    const { match } = this
    const { name, look } = this.link.self()
    const acts = match.acts().filter(act => act.by === match.me).map(({ at, kind, data }) => ({ at, kind, data }))
    return { name, look, game: match.game, seed: match.seed, setup: match.setup, acts, notes: this.notes }
  }
}

function moved(data: unknown, by: number): unknown {
  if (typeof data !== 'object' || data === null || Array.isArray(data) || !('t' in data) || typeof data.t !== 'number') return data
  return { ...data, t: data.t + by }
}

/** A room with one other person in it: whoever is on the tape. */
export function ghost(tape: Tape, me: Hello): Link {
  const room = hall()
  const link = room.join('ghost', me)
  const other = room.join('ghost', { name: tape.name, look: tape.look })
  const table = matches(other)
  const timers = new Set<ReturnType<typeof setTimeout>>()

  const play = (match: Match, moments: readonly Moment[], say: (moment: Moment) => void) => {
    let next = 0
    const step = () => {
      if (match.over) return
      while (next < moments.length && moments[next]!.at <= match.now()) say(moments[next++]!)
      if (next === moments.length) return
      const timer = setTimeout(() => {
        timers.delete(timer)
        step()
      }, moments[next]!.at - match.now())
      timers.add(timer)
    }
    step()
  }
  table.onMatch(match => {
    if (match.game !== tape.game) return
    play(match, tape.acts, ({ at, kind, data }) => match.act(kind, data, at))
    play(match, tape.notes, ({ kind, data }) => other.send(kind, moved(data, other.clock() - match.now())))
  })
  // When the living one goes, the ghost has nobody to haunt.
  let met = false
  other.onState(state => {
    met ||= state === 'together'
    if (!met || state !== 'waiting') return
    for (const timer of timers) clearTimeout(timer)
    table.close()
    other.leave()
  })
  return link
}
