/**
 * Doing one thing together: a race, a duel, a fight against the same moth.
 *
 *   const table = matches(link)
 *   table.onMatch(match => ...)                     // on both laptops, whoever started it
 *   table.start('race', { street: 'saltwick/0' })   // starts for both in three seconds
 *
 *   match.dice('problems').pick(PROBLEMS)           // the same problem on both
 *   match.act('solved', { floor: 1 })               // tell, with the time on the shared clock
 *   match.first('solved')                           // who won, once nothing can change it
 *
 * Nobody is in charge. Both laptops keep the same list of everything anybody did, in
 * the same order, and work out the rest from that list; so they agree without asking,
 * and a laptop that dropped out or reloaded only needs the list to be back in it.
 *
 * Order: by time on the shared clock, and two things in the same millisecond by a
 * coin that was thrown when the match was dealt, the same on both sides and in nobody's
 * favour for longer than one match.
 *
 * Settled: news needs a moment to travel, so something that happened there a blink
 * earlier can still arrive and take its place further up the list. Each laptop promises
 * "nothing more from me before this time" along with its news. What lies before
 * everybody's promise cannot change any more. Show a guess early if you like, hand out
 * the prize when it is settled. Somebody who drops out holds this up until the link
 * gives up on them, a minute later.
 *
 * What is shared is a moment, not a judge: the times come from the players' own laptops
 * and are believed. That is right for two people who know each other.
 */
import { anything, list, num, shape, text, whole, yesNo, type Check } from './check'
import type { Link } from './room'
import { cleanName } from './wire'

export interface Act {
  /** Player.id of whoever did it */
  readonly by: string
  /** their first act of this match is 1 */
  readonly n: number
  /** milliseconds since the start, on the shared clock */
  readonly at: number
  readonly kind: string
  readonly data: unknown
}

export interface Player {
  /** the link id they had when the match was dealt */
  readonly id: string
  /** Peer.player, or '' */
  readonly player: string
  readonly name: string
}

/** The same rolls on every laptop, in the same order. */
export interface Dice {
  /** 0 up to, not including, 1 */
  next(): number
  /** 0 up to, not including, count */
  below(count: number): number
  pick<T>(from: readonly T[]): T
  /** a shuffled copy */
  shuffle<T>(items: readonly T[]): T[]
}

export interface StartOptions {
  /** the countdown, in milliseconds */
  lead?: number
  /** to deal a race again exactly as it was */
  seed?: number
}

interface Deal {
  id: string
  /** how many matches came before it; of two that were started at once the smaller id counts */
  turn: number
  game: string
  seed: number
  players: Player[]
  setup: unknown
  /** the start, on the clock of whoever sends this */
  zero: number
  over: boolean
  /** how many acts there are in all; those that are not in here follow right behind */
  total: number
  acts: Act[]
}

interface News {
  id: string
  acts: Act[]
  /** nothing more from the sender before this time */
  promise: number
}

/** Taking part in more than this is not a game any more, it is a broken one. */
const MOST_ACTS = 5_000
/** An act is news, not a document. In characters. */
const MOST_NEWS = 8_000
/** A long story goes out in parts of about this many characters. */
const PART = 60_000
const DAY = 86_400_000
const LEAD = 3_000
/** Kept for the match itself: it is finished, or somebody called it off. */
const END = '-end'

const isAct: Check<Act> = shape<Act>({ by: text(64), n: whole(1, MOST_ACTS), at: num(-DAY, DAY), kind: text(32), data: anything })
const isPlayer: Check<Player> = shape<Player>({ id: text(64), player: text(64), name: raw => cleanName(raw) })
const isDeal: Check<Deal> = shape<Deal>({
  id: text(32), turn: whole(0, 1e9), game: text(64), seed: whole(0, 0xffffffff), players: list(isPlayer, 4), setup: anything,
  zero: num(0, 1e14), over: yesNo, total: whole(0, MOST_ACTS * 4), acts: list(isAct, MOST_ACTS),
})
const isNews: Check<News> = shape<News>({ id: text(32), acts: list(isAct, MOST_ACTS), promise: num(-DAY, DAY) })

export class Match {
  readonly id: string
  readonly game: string
  readonly seed: number
  readonly setup: unknown
  /** sorted by id, the same on every laptop */
  readonly players: readonly Player[]
  /** @internal */
  readonly turn: number
  private zero: number
  private readonly born: number
  private readonly log: Act[] = []
  /** how many of everybody's acts are here */
  private readonly count = new Map<string, number>()
  private readonly promises = new Map<string, number>()
  private readonly fns = new Set<() => void>()
  /** the players in the order the coin put them */
  private readonly lots: readonly string[]
  /** our own promise */
  private floor = -DAY
  private latest = -Infinity
  private replaced = false

  /** @internal Made by matches(). dealer is whoever sent the deal, or nobody when it was us. */
  constructor(private readonly link: Link, private readonly deal: Deal, private readonly dealer: string | null, private readonly tell: (news: News) => void) {
    ({ id: this.id, turn: this.turn, game: this.game, seed: this.seed, setup: this.setup } = deal)
    this.players = [...new Map(deal.players.map(player => [player.id, player])).values()].sort((a, b) => (a.id < b.id ? -1 : 1))
    this.zero = deal.zero
    this.born = link.clock()
    this.tune()
    this.lots = this.dice('ties').shuffle(this.players.map(player => player.id))
  }

  /**
   * The start on our clock. The first comparison of clocks is a rough one, so look again
   * for a moment, unless the dealer has reloaded and their clock is unknown once more.
   */
  private tune(): void {
    if (this.dealer === null || this.link.clock() - this.born > 1_500) return
    if (this.link.peers().some(peer => peer.id === this.dealer && peer.ms !== null)) this.zero = this.deal.zero - this.link.offset(this.dealer)
  }

  /** Milliseconds since the start; below zero while counting down. Never runs backwards. */
  now(): number {
    this.tune()
    return this.latest = Math.max(this.latest, Math.round(this.link.clock() - this.zero))
  }

  /** The Player.id I play as, or null for somebody who walked in later and may watch. */
  get me(): string | null {
    return this.seatOf(this.link.me)
  }

  get over(): boolean {
    return this.replaced || this.log.some(act => act.kind === END)
  }

  /**
   * Which player somebody on the link is. Usually their own id. Somebody whose browser
   * was closed comes back with a new one, and gets their old place if it is empty.
   */
  seatOf(id: string): string | null {
    if (this.players.some(player => player.id === id)) return id
    const people = [this.link.self(), ...this.link.peers()]
    const who = people.find(person => person.id === id)
    if (!who?.player) return null
    return this.players.find(({ id: seat, player }) => player === who.player && !people.some(person => person.id === seat))?.id ?? null
  }

  /** A row of rolls of its own for every name, so that one more roll here does not change what is dealt there. */
  dice(name: string): Dice {
    return makeDice(this.seed ^ hash(name))
  }

  /** Whose turn it is, going round, with the first one drawn by lot. */
  turnOf(round: number): string {
    return this.lots[round % this.lots.length]!
  }

  /**
   * Something I did, now, or at another time when a recording is played back (ghost.ts).
   * Ignored when the match is over or when I only watch.
   */
  act(kind: string, data: unknown = null, when = -Infinity): void {
    const { me } = this
    if (me === null || this.over) return
    // After a reload our own acts come back to us from the others, and this one is numbered after the last of them.
    if (this.log.length < this.deal.total && this.link.clock() - this.born < 2_000) {
      setTimeout(() => this.act(kind, data, when), 50)
      return
    }
    const n = (this.count.get(me) ?? 0) + 1
    if (n > MOST_ACTS || kind.length > 32 || JSON.stringify(data ?? null).length > MOST_NEWS) {
      console.warn(`match: "${kind.slice(0, 32)}" is too much for one match`)
      return
    }
    const at = Math.max(when === -Infinity ? this.now() : Math.round(when), this.floor)
    const act: Act = { by: me, n, at, kind, data: data ?? null }
    this.floor = at + 1
    this.add([act])
    this.tell({ id: this.id, acts: [act], promise: this.floor })
    this.changed()
  }

  /** It is finished, or I am giving up, for everybody. */
  end(): void {
    this.act(END)
  }

  /** Everything anybody did, or everything of one kind, in the order that counts. */
  acts(kind?: string): readonly Act[] {
    return this.log.filter(act => (kind === undefined ? act.kind !== END : act.kind === kind))
  }

  /** Before this time nothing can change any more. */
  settled(): number {
    let until = Math.max(this.now(), this.floor)
    for (const peer of this.link.peers()) {
      const seat = this.seatOf(peer.id)
      if (seat !== null) until = Math.min(until, this.promises.get(seat) ?? -Infinity)
    }
    return until
  }

  /** The first of its kind, once nobody can have been faster. This is how a race is won. */
  first(kind: string): Act | null {
    const act = this.log.find(one => one.kind === kind)
    return act && act.at < this.settled() ? act : null
  }

  /** Called when the list, or what is settled, may have changed. Work it out again from acts(). */
  onChange(fn: () => void): () => void {
    this.fns.add(fn)
    return () => void this.fns.delete(fn)
  }

  /** @internal */
  changed(): void {
    for (const fn of [...this.fns]) {
      try { fn() } catch (error) { console.error('match: a listener failed', error) }
    }
  }

  /** @internal Another match took its place. */
  replace(): void {
    this.replaced = true
    this.changed()
  }

  /** @internal The deal as we would tell it now: on our clock, with everything that happened since. */
  retell(): Deal {
    const { id, turn, game, seed, players, setup, zero, over, log } = this
    return { id, turn, game, seed, players: [...players], setup, zero, over, total: log.length, acts: log }
  }

  /** @internal Nothing more from me before now, nor before anything I have heard of. */
  promise(): number {
    return this.floor = Math.max(this.floor, this.now())
  }

  /** @internal What somebody sent. Says whether any of it was new. */
  take(from: string, acts: readonly Act[], promise = -DAY): boolean {
    const isNew = this.add(acts)
    // They may be a blink ahead of us. What we do next still comes after what we have just seen.
    for (const act of acts) this.floor = Math.max(this.floor, act.at + 1)
    const seat = this.seatOf(from)
    if (seat !== null) this.promises.set(seat, Math.max(this.promises.get(seat) ?? -Infinity, promise))
    return isNew
  }

  private add(acts: readonly Act[]): boolean {
    let isNew = false
    for (const act of acts) {
      // Everybody's acts are numbered and come in order, so any other number is one we have.
      if (act.n !== (this.count.get(act.by) ?? 0) + 1 || !this.players.some(player => player.id === act.by)) continue
      this.count.set(act.by, act.n)
      let i = this.log.length
      while (i > 0 && this.isBefore(act, this.log[i - 1]!)) i--
      this.log.splice(i, 0, act)
      isNew = true
    }
    return isNew
  }

  private isBefore(a: Act, b: Act): boolean {
    if (a.at !== b.at) return a.at < b.at
    if (a.by !== b.by) return this.lots.indexOf(a.by) < this.lots.indexOf(b.by)
    return a.n < b.n
  }
}

export interface Matches {
  /** Deals a match to everybody who is here, or just to me when nobody is. */
  start(game: string, setup?: unknown, options?: StartOptions): Match
  /** the last one, which may be over */
  readonly current: Match | null
  /** Called for every match, whoever started it, and for one that was going on when we arrived. */
  onMatch(fn: (match: Match) => void): () => void
  /** Call it together with link.leave(). */
  close(): void
}

/** One table per link: everybody here plays the same match, one after the other. */
export function matches(link: Link): Matches {
  let current: Match | null = null
  const fns = new Set<(match: Match) => void>()
  const met = new Map<string, number>()

  const say = (news: News) => link.send('match.news', news)

  /** The deal and the whole story so far, for a page that knows nothing yet. */
  const tellAll = (match: Match, to: string) => {
    const deal = match.retell()
    const [first = [], ...rest] = inParts(deal.acts)
    link.send<Deal>('match.deal', { ...deal, acts: first }, to)
    for (const part of rest) link.send<News>('match.news', { id: match.id, acts: part, promise: -DAY }, to)
    link.send<News>('match.news', { id: match.id, acts: [], promise: match.promise() }, to)
  }

  const sitDown = (match: Match) => {
    const before = current
    current = match
    before?.replace()
    // One that was over before we arrived is only there to count on from.
    if (match.over) return
    for (const fn of [...fns]) {
      try { fn(match) } catch (error) { console.error('match: a listener failed', error) }
    }
  }

  const heard = (match: Match, from: string, acts: readonly Act[], promise?: number) => {
    const isNew = match.take(from, acts, promise)
    // Our promise is what settles their news over there. Only news is answered, never a mere promise.
    if (isNew) say({ id: match.id, acts: [], promise: match.promise() })
    match.changed()
  }

  /** Two people pressed "race" at the same moment, or played on alone while they were apart: both sides keep the same one. */
  const isBetter = (deal: Deal, than: Match) => {
    if (deal.over !== than.over) return than.over
    return deal.turn !== than.turn ? deal.turn > than.turn : deal.id < than.id
  }

  const offs = [
    link.on('match.deal', (deal, from) => {
      if (current?.id === deal.id) return heard(current, from, deal.acts)
      if (current && !isBetter(deal, current)) return
      const match = new Match(link, deal, from, say)
      match.take(from, deal.acts)
      sitDown(match)
      say({ id: match.id, acts: [], promise: match.promise() })
    }, isDeal),
    link.on('match.news', (news, from) => {
      if (current?.id === news.id) heard(current, from, news.acts, news.promise)
    }, isNews),
    link.onPeer(peers => {
      for (const peer of peers) {
        if (peer.away || met.get(peer.id) === peer.since) continue
        // A new page over there, even if it is an old friend: it knows nothing yet.
        met.set(peer.id, peer.since)
        if (current) tellAll(current, peer.id)
      }
      current?.changed()
    }),
  ]
  // Time passes even when nobody does anything, and "time is up" has to settle too.
  const ticker = setInterval(() => {
    if (current && !current.over && current.me !== null) say({ id: current.id, acts: [], promise: current.promise() })
  }, 1_000)

  return {
    start(game, setup = null, { lead = LEAD, seed = crypto.getRandomValues(new Uint32Array(1))[0]! } = {}) {
      const deal: Deal = {
        id: Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join(''),
        turn: (current?.turn ?? 0) + 1,
        game,
        seed: seed >>> 0,
        players: [link.self(), ...link.peers().filter(peer => !peer.away)].map(({ id, player, name }) => ({ id, player, name })),
        setup,
        zero: link.clock() + lead,
        over: false,
        total: 0,
        acts: [],
      }
      const match = new Match(link, deal, null, say)
      link.send('match.deal', deal)
      sitDown(match)
      return match
    },
    get current() {
      return current
    },
    onMatch(fn) {
      fns.add(fn)
      return () => void fns.delete(fn)
    },
    close() {
      clearInterval(ticker)
      for (const off of offs) off()
      fns.clear()
    },
  }
}

/** Cut so that no part comes near the longest message the link carries. */
function inParts(acts: readonly Act[]): Act[][] {
  const parts: Act[][] = []
  let size = Infinity
  for (const act of acts) {
    const length = JSON.stringify(act).length
    if (size + length > PART) {
      parts.push([])
      size = 0
    }
    parts.at(-1)!.push(act)
    size += length
  }
  return parts
}

/** Mulberry32: tiny, quick, and the same in every browser because it only uses whole numbers. */
export function makeDice(seed: number): Dice {
  let state = seed >>> 0
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
  const below = (count: number) => Math.floor(next() * count)
  return {
    next,
    below,
    pick: from => from[below(from.length)]!,
    shuffle(items) {
      const out = [...items]
      for (let i = out.length - 1; i > 0; i--) {
        const j = below(i + 1);
        [out[i], out[j]] = [out[j]!, out[i]!]
      }
      return out
    },
  }
}

function hash(name: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < name.length; i++) h = Math.imul(h ^ name.charCodeAt(i), 0x01000193)
  return h >>> 0
}
