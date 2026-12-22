/**
 * The conversation in one room, whatever carries it.
 *
 * This is where a dropped Wi-Fi, a reloaded page, a laptop that slept and a second
 * connection to the same person all turn into something simple for the game: a list
 * of people, and messages that arrive the way their type promises.
 *
 * How nothing gets lost: every message to a person has a number and stays in their
 * outbox until they say they have read that far. When a connection to them dies and
 * another opens, whatever is still in the outbox goes out again, and the numbers let
 * them skip what they already had. After a minute of silence, or when their page was
 * reloaded, the old conversation is over: they arrive as somebody new, and Peer.since
 * tells the game so.
 */
import type { Check } from './check'
import type { Carrier, Carry, Ear, Line, Trouble } from './line'
import type { Hello, Link, LinkState, Peer } from './room'
import {
  CLOSED, FULL, LEFT, MOST, MOST_FAST, WIRE, cleanLook, cleanName, isFast, isId, isLatest, isType, read, write,
  type Card, type Frame,
} from './wire'

const BEAT = 1_000
/** No sound for this long and they count as away: three heartbeats missed. */
const SILENT = 3_500
/** Away for this long and their place is free again. */
const FORGET = 60_000
/** A page that closed has this long to turn out to be a reload. */
const BACK_SOON = 5_000
/** Their first messages wait at most this long for the clocks to be compared. */
const CLOCK_WAIT = 2_000
/** Alone for this long: ask the next matchmaker as well. */
const ALONE = 3_000
/** Longer between two of our own heartbeats means that this laptop was asleep. */
const ASLEEP = 5_000
/** Nobody came back by themselves for this long: start over from the introduction. */
const START_OVER = 15_000
const START_OVER_AT_MOST = 120_000
/** "Somebody is there but cannot be reached" is old news after this long: every new try says it again if it is still true. */
const OLD_NEWS = 90_000
const PEOPLE = 4

/** Somebody this far behind is not going to catch up. */
const OUTBOX = { messages: 2_000, characters: 4 * 1024 * 1024 }
/** What one connection may say per second, and at once. The game stays far below both. */
const RATE = { messages: 400, characters: 1024 * 1024 }
const BURST = { messages: 6_000, characters: 8 * 1024 * 1024 }
/** Somebody who shouts that much is not listened to for this long. */
const MUTED = 30_000
/** Different '=types' remembered per person. */
const REMEMBERED = 64

/** '~pos' and '=code' may be sent as often as the game likes; this is how often they really go. */
const FAST_GAP = 40
const LATEST_GAP = 100

interface Wire {
  readonly line: Line
  /** the carrier it came from; the lowest one that works is used */
  readonly rank: number
  readonly opened: number
  seat: Seat | null
  heard: number
  dead: boolean
  /** one of us said "full" on it and forgot the other's name, so say it again when that changes */
  again: boolean
  /** what is left of its BURST */
  messages: number
  characters: number
  counted: number
}

interface Sample {
  /** their clock minus ours */
  readonly offset: number
  /** how long there and back took; the truth is within half of this */
  readonly trip: number
}

interface Seat {
  card: Card
  readonly since: number
  /** they have a place for us too, so 'together' is true on both laptops or on neither */
  sure: boolean
  away: boolean
  awaySince: number
  /** they said their page is closing */
  leaving: boolean
  wires: Wire[]
  using: Wire | null
  /** to them */
  readonly run: number
  sent: number
  readonly outbox: Map<number, { type: string; text: string }>
  weight: number
  /** from them */
  theirRun: number
  got: number
  readonly newest: Map<string, number>
  readonly latest: Map<string, unknown>
  others: string[]
  samples: Sample[]
  /** messages that came before we knew what time it is over there */
  early: [type: string, data: unknown][] | null
}

interface Listener {
  fn: (data: never, from: string) => void
  check: Check<unknown> | undefined
}

interface Net {
  carrier: Carrier | null
  ready: boolean
  trouble: Trouble | null
  troubleAt: number
}

interface Paced {
  at: number
  type: string
  to: string | undefined
  json: string | null
  timer: ReturnType<typeof setTimeout> | undefined
}

export interface TalkOptions {
  /** who I am in this room; made up when missing */
  id?: string
  /** told when that had to change, so that a reload keeps the new one */
  keepId?: (id: string) => void
  clock?: () => number
}

export const newId = (): string => Array.from(crypto.getRandomValues(new Uint8Array(8)), b => b.toString(16).padStart(2, '0')).join('')

export class Talk implements Link {
  private id: string
  private readonly boot: number
  private readonly now: () => number
  private mine: { player: string; name: string; look: Readonly<Record<string, string>> }
  private readonly seats = new Map<string, Seat>()
  private readonly wires = new Set<Wire>()
  private readonly nets: Net[] = []
  private readonly listeners = new Map<string, Set<Listener>>()
  private readonly peerFns = new Set<(peers: Peer[]) => void>()
  private readonly stateFns = new Set<(state: LinkState, trouble: Trouble | null) => void>()
  private readonly paced = new Map<string, Paced>()
  /** the newest value of every '=type' said to everybody, for whoever comes later */
  private readonly latest = new Map<string, string>()
  private readonly muted = new Map<string, number>()
  private readonly heart: ReturnType<typeof setInterval>
  private readonly pageEvents = new AbortController()
  private runs = 0
  /** one count for the whole page, so that it never starts again while somebody still remembers it */
  private fastSent = 0
  private beats = 0
  private lastBeat: number
  private closed = false
  private refused: 'full' | 'version' | null = null
  private aloneSince: number
  private missingSince = 0
  private startOverAt = Infinity
  private startOverAfter = START_OVER
  private toldPeers = '[]'
  private toldState = ''

  constructor(readonly code: string, hello: Hello, private readonly carries: readonly Carry[], private readonly options: TalkOptions = {}) {
    this.now = options.clock ?? Date.now
    this.id = options.id ?? newId()
    this.boot = Math.floor(this.now()) * 1000 + Math.floor(Math.random() * 1000)
    this.mine = tidy(hello)
    this.lastBeat = this.aloneSince = this.now()
    this.toldState = this.stateKey()
    this.heart = setInterval(() => this.beat(), BEAT)
    if (typeof globalThis.addEventListener === 'function') {
      const { signal } = this.pageEvents
      globalThis.addEventListener('pagehide', () => this.sayToAll(['b', CLOSED]), { signal })
      globalThis.addEventListener('online', () => this.hurry(), { signal })
    }
    this.openNext()
  }

  get me(): string {
    return this.id
  }

  // ---- what the game asks ------------------------------------------------

  self(): Peer {
    return { id: this.id, ...this.mine, away: false, ms: 0, since: Math.floor(this.boot / 1000) }
  }

  peers(): Peer[] {
    return [...this.seats.values()].filter(seat => seat.sure).map(seat => ({
      id: seat.card.id,
      player: seat.card.player,
      name: seat.card.name,
      look: seat.card.look,
      away: seat.away,
      ms: tripOf(seat),
      since: seat.since,
    })).sort((a, b) => (a.id < b.id ? -1 : 1))
  }

  state(): LinkState {
    let known = false
    for (const seat of this.seats.values()) {
      if (!seat.sure) continue
      if (!seat.away) return 'together'
      known = true
    }
    if (known) return 'lost'
    return this.nets.some(net => net.ready) || this.closed ? 'waiting' : 'joining'
  }

  trouble(): Trouble | null {
    if (this.closed || this.state() === 'together') return null
    if (this.refused) return this.refused
    const has = (kind: Trouble) => (net: Net) => net.trouble === kind
    if (this.nets.some(has('full'))) return 'full'
    if (this.nets.some(has('blocked'))) return 'blocked'
    return this.nets.length > 0 && this.nets.every(has('offline')) ? 'offline' : null
  }

  latency(): number | null {
    const trips = [...this.seats.values()].filter(seat => !seat.away).map(tripOf).filter(ms => ms !== null)
    return trips.length ? Math.max(...trips) : null
  }

  clock(): number {
    return this.now()
  }

  offset(id: string): number {
    const seat = this.seats.get(id)
    return seat ? bestOf(seat.samples)?.offset ?? 0 : 0
  }

  on<T>(type: string, fn: (data: T, from: string) => void, check?: Check<T>): () => void {
    const listener: Listener = { fn, check }
    const all = this.listeners.get(type) ?? new Set()
    this.listeners.set(type, all.add(listener))
    // An '=type' is a fact, not an event: whoever starts listening late hears how things stand.
    if (isLatest(type)) {
      queueMicrotask(() => {
        for (const seat of this.seats.values()) {
          if (all.has(listener) && seat.latest.has(type)) this.hand(listener, seat.latest.get(type), seat.card.id)
        }
      })
    }
    return () => void all.delete(listener)
  }

  onPeer(fn: (peers: Peer[]) => void): () => void {
    this.peerFns.add(fn)
    queueMicrotask(() => { if (this.peerFns.has(fn)) safely(() => fn(this.peers())) })
    return () => void this.peerFns.delete(fn)
  }

  onState(fn: (state: LinkState, trouble: Trouble | null) => void): () => void {
    this.stateFns.add(fn)
    queueMicrotask(() => { if (this.stateFns.has(fn)) safely(() => fn(this.state(), this.trouble())) })
    return () => void this.stateFns.delete(fn)
  }

  // ---- what the game says ------------------------------------------------

  send<T>(type: string, data: T, to?: string): void {
    if (this.closed) return
    const json = asJson(data)
    if (!isType(type) || json === null || json.length > (isFast(type) ? MOST_FAST : MOST) - 128) {
      console.warn(`link: cannot send "${String(type).slice(0, 40)}": ${json === null ? 'not plain data' : isType(type) ? `${json.length} characters is too long` : 'not a message type'}`)
      return
    }
    if (isFast(type)) return this.pace(type, to, json, FAST_GAP)
    if (isLatest(type)) {
      if (to === undefined) this.latest.set(type, json)
      return this.pace(type, to, json, LATEST_GAP)
    }
    // "Here is my program" and then "run it": the program must not come second.
    for (const wait of this.paced.values()) if (wait.json !== null && isLatest(wait.type)) this.release(wait)
    this.post(type, to, json)
  }

  hello(change: Partial<Hello>): void {
    this.mine = tidy({ ...this.mine, ...change })
    for (const wire of this.wires) this.introduce(wire)
  }

  leave(): void {
    if (this.closed) return
    this.sayToAll(['b', LEFT])
    this.closed = true
    clearInterval(this.heart)
    this.pageEvents.abort()
    for (const { timer } of this.paced.values()) clearTimeout(timer)
    this.seats.clear()
    this.listeners.clear()
    this.peerFns.clear()
    this.stateFns.clear()
    // The goodbye needs a moment to get out before the connection goes.
    setTimeout(() => { for (const net of this.nets) net.carrier?.close() }, 200)
  }

  /** Goes out now, or in a moment if the last one of its kind only just went. */
  private pace(type: string, to: string | undefined, json: string, gap: number): void {
    const key = `${type}|${to ?? ''}`
    let wait = this.paced.get(key)
    if (!wait) this.paced.set(key, wait = { at: -Infinity, type, to, json: null, timer: undefined })
    wait.json = json
    if (wait.timer !== undefined) return
    const left = wait.at + gap - this.now()
    if (left <= 0) this.release(wait)
    // A clock that was set back must not hold a message for an hour.
    else wait.timer = setTimeout(() => this.release(wait), Math.min(left, gap))
  }

  private release(wait: Paced): void {
    clearTimeout(wait.timer)
    wait.timer = undefined
    wait.at = this.now()
    const { json } = wait
    wait.json = null
    if (json !== null) this.post(wait.type, wait.to, json)
  }

  private post(type: string, to: string | undefined, json: string): void {
    const seats = to === undefined ? [...this.seats.values()] : [this.seats.get(to)]
    for (const seat of seats) {
      if (!seat) continue
      if (!isFast(type)) this.queue(seat, type, json)
      else if (!seat.away) seat.using?.line.fast(`["f",${++this.fastSent},"${type}",${json}]`)
    }
  }

  private queue(seat: Seat, type: string, json: string): void {
    if (isLatest(type)) {
      for (const [n, old] of seat.outbox) {
        if (old.type !== type) continue
        seat.outbox.delete(n)
        seat.weight -= old.text.length
      }
    }
    const text = `["m",${seat.run},${++seat.sent},"${type}",${json}]`
    seat.outbox.set(seat.sent, { type, text })
    seat.weight += text.length
    if (seat.outbox.size > OUTBOX.messages || seat.weight > OUTBOX.characters) {
      this.drop(seat, true)
      this.tell()
    } else seat.using?.line.send(text)
  }

  // ---- lines -------------------------------------------------------------

  /** before: the same carrier until a moment ago. What it told us is still true, so what the person reads does not flicker. */
  private openNext(before?: Net): void {
    const rank = this.nets.length
    const carry = this.carries[rank]
    if (!carry) return
    const net: Net = {
      carrier: null, ready: before?.ready ?? false,
      trouble: before?.trouble === 'blocked' ? 'blocked' : null, troubleAt: before?.troubleAt ?? 0,
    }
    this.nets.push(net)
    const isCurrent = () => !this.closed && this.nets[rank] === net
    net.carrier = carry(this.code, {
      ready: () => {
        if (!isCurrent()) return
        net.ready = true
        if (net.trouble === 'offline') net.trouble = null
        this.tell()
      },
      trouble: kind => {
        if (!isCurrent()) return
        net.trouble = kind
        net.troubleAt = this.now()
        if (kind === 'offline') {
          net.ready = false
          if (this.nets.length === rank + 1) this.openNext()
        }
        // They are there, only the connection does not come. That is worth one fresh start right away, and more later.
        if (kind === 'blocked' && this.startOverAt === Infinity) this.startOverAt = this.now()
        this.tell()
      },
      met: line => {
        if (isCurrent()) {
          net.trouble = null
          return this.met(line, rank)
        }
        line.hangUp()
        return { hear() {}, gone() {} }
      },
    })
  }

  private met(line: Line, rank: number): Ear {
    const now = this.now()
    const wire: Wire = { line, rank, opened: now, seat: null, heard: now, dead: false, again: false, ...BURST, counted: now }
    this.wires.add(wire)
    this.introduce(wire)
    return {
      hear: text => this.hear(wire, text),
      gone: () => {
        this.cut(wire)
        this.tell()
      },
    }
  }

  private introduce(wire: Wire): void {
    wire.line.send(write(['h', { v: WIRE, id: this.id, boot: this.boot, ...this.mine }]))
  }

  private cut(wire: Wire): void {
    if (wire.dead) return
    wire.dead = true
    this.wires.delete(wire)
    const { seat } = wire
    if (!seat) return
    wire.seat = null
    seat.wires = seat.wires.filter(other => other !== wire)
    this.review(seat)
  }

  private hangUp(wire: Wire): void {
    this.cut(wire)
    wire.line.hangUp()
  }

  private sayToAll(frame: Frame): void {
    const text = write(frame)
    for (const wire of this.wires) wire.line.send(text)
  }

  // ---- people ------------------------------------------------------------

  private hear(wire: Wire, text: unknown): void {
    if (this.closed || wire.dead || !this.mayTalk(wire, text)) return
    const frame = read(text)
    if (!frame) return
    if (frame[0] === 'h') this.greet(wire, frame[1])
    const { seat } = wire
    if (!seat) return
    wire.heard = this.now()
    // Anything in order after a goodbye means they stayed after all. The fast path has no order.
    if (frame[0] !== 'f') seat.leaving = false
    const news = !seat.sure && frame[0] !== 'h'
    if (news) seat.sure = true
    switch (frame[0]) {
      case 'p': {
        const [, theirs, run, got, others] = frame
        wire.line.send(write(['q', theirs, this.now(), seat.theirRun, seat.got]))
        // In a hidden tab our own timers may be a minute late, and their question is not.
        if (seat.early) this.ping(wire)
        this.readUpTo(seat, run, got)
        seat.others = others
        break
      }
      case 'q': {
        const [, mine, theirs, run, got] = frame
        measure(seat, mine, theirs, this.now())
        if (seat.samples.length) this.openEarly(seat)
        this.readUpTo(seat, run, got)
        break
      }
      case 'm': {
        const [, run, n, type, data] = frame
        if (run < seat.theirRun || (run === seat.theirRun && n <= seat.got)) break
        seat.theirRun = run
        seat.got = n
        if (seat.early) seat.early.push([type, data])
        else this.take(seat, type, data)
        break
      }
      case 'f': {
        const [, n, type, data] = frame
        if (n <= (seat.newest.get(type) ?? 0) || (!seat.newest.has(type) && seat.newest.size >= REMEMBERED)) break
        seat.newest.set(type, n)
        // Without their clock a position cannot be placed in time. This path may lose things, so it does.
        if (!seat.early) this.deliver(type, data, seat.card.id)
        break
      }
      case 'b':
        if (frame[1] === CLOSED) seat.leaving = true
        else {
          if (frame[1] === FULL) {
            this.refused = 'full'
            wire.again = true
          }
          this.drop(seat, false)
          // They left on purpose, so there is nobody to go looking for.
          if (!this.seats.size) this.startOverAt = Infinity
          this.tell()
          return
        }
    }
    if (news || seat.away || seat.leaving) {
      this.review(seat)
      this.tell()
    }
  }

  private greet(wire: Wire, card: Card): void {
    const now = this.now()
    if (card.v !== WIRE) {
      this.refused = 'version'
      return this.tell()
    }
    if (card.id === this.id) {
      // The browser copied this tab, id and all. The newer of the two takes a new one.
      if (this.boot <= card.boot) return
      this.id = newId()
      this.options.keepId?.(this.id)
      for (const other of this.wires) this.introduce(other)
    }
    if ((this.muted.get(card.id) ?? 0) > now) return
    if (wire.seat && wire.seat.card.id !== card.id) this.drop(wire.seat, false)

    let seat = this.seats.get(card.id)
    // A connection to a page that has been reloaded in the meantime.
    if (seat && card.boot < seat.card.boot) return
    const isNew = !seat || seat.card.boot !== card.boot
    if (seat && isNew) this.drop(seat, true)
    if (wire.dead) return
    if (!seat || isNew) {
      if (this.isFull()) {
        wire.again = true
        return wire.line.send(write(['b', FULL]))
      }
      // Somebody who is only away makes room for somebody who is here.
      if (this.seats.size >= PEOPLE - 1) this.drop([...this.seats.values()].filter(other => other.away).sort((a, b) => a.awaySince - b.awaySince)[0]!, true)
      if (wire.again) {
        wire.again = false
        this.introduce(wire)
      }
      seat = {
        card, since: now, sure: false, away: false, awaySince: now, leaving: false, wires: [], using: null,
        run: ++this.runs, sent: 0, outbox: new Map(), weight: 0,
        theirRun: 0, got: 0, newest: new Map(), latest: new Map(), others: [], samples: [], early: [],
      }
      this.seats.set(card.id, seat)
      for (const [type, json] of this.latest) this.queue(seat, type, json)
    }
    seat.card = card
    this.refused = null
    if (wire.seat !== seat) {
      wire.seat = seat
      wire.heard = now
      seat.wires.push(wire)
      // A few quick questions first: a race may start in a second, and it needs their clock.
      for (const wait of [0, 120, 300, 600]) setTimeout(() => this.ping(wire), wait)
    }
    this.review(seat)
    this.dropDoubles()
    this.tell()
  }

  private isFull(): boolean {
    return this.seats.size >= PEOPLE - 1 && [...this.seats.values()].every(seat => !seat.away)
  }

  /** Somebody whose browser crashed is back in a new window: the old one is never coming back. */
  private dropDoubles(): void {
    const here = new Set([...this.seats.values()].filter(seat => !seat.away).map(seat => seat.card.player))
    for (const seat of [...this.seats.values()]) if (seat.away && seat.card.player && here.has(seat.card.player)) this.drop(seat, true)
  }

  private ping(wire: Wire): void {
    const { seat } = wire
    if (this.closed || !seat) return
    const others = [...this.seats.values()].filter(other => other !== seat && !other.away).map(other => other.card.id)
    wire.line.send(write(['p', this.now(), seat.theirRun, seat.got, others]))
  }

  private readUpTo(seat: Seat, run: number, got: number): void {
    if (run !== seat.run) return
    for (const [n, { text }] of seat.outbox) {
      if (n > got) break
      seat.outbox.delete(n)
      seat.weight -= text.length
    }
  }

  /** Are they there, and which of their lines is the one to use? */
  private review(seat: Seat): void {
    const now = this.now()
    const alive = seat.wires.filter(wire => now - wire.heard <= SILENT)
    const away = seat.leaving || !alive.length
    if (away && !seat.away) seat.awaySince = now
    seat.away = away
    // Of two from the same carrier the younger: the older one is why there are two.
    const best = (alive.length ? alive : [...seat.wires]).sort((a, b) => a.rank - b.rank || b.opened - a.opened)[0] ?? null
    if (best === seat.using) return
    seat.using = best
    if (best) for (const { text } of seat.outbox.values()) best.line.send(text)
  }

  /** Their place is free again. The lines are left open when they still have something to say. */
  private drop(seat: Seat, hangUp: boolean): void {
    if (this.seats.get(seat.card.id) === seat) this.seats.delete(seat.card.id)
    const { wires } = seat
    seat.wires = []
    seat.using = null
    seat.outbox.clear()
    for (const wire of wires) {
      wire.seat = null
      if (hangUp) this.hangUp(wire)
    }
  }

  private mayTalk(wire: Wire, text: unknown): boolean {
    const now = this.now()
    const passed = Math.max(0, now - wire.counted) / 1000
    wire.counted = now
    wire.messages = Math.min(BURST.messages, wire.messages + passed * RATE.messages) - 1
    wire.characters = Math.min(BURST.characters, wire.characters + passed * RATE.characters) - (typeof text === 'string' ? text.length : 0)
    if (wire.messages > 0 && wire.characters > 0) return true
    if (wire.seat) this.muted.set(wire.seat.card.id, now + MUTED)
    console.warn('link: too much noise from the other side, hanging up')
    this.hangUp(wire)
    this.tell()
    return false
  }

  private take(seat: Seat, type: string, data: unknown): void {
    if (isLatest(type) && (seat.latest.has(type) || seat.latest.size < REMEMBERED)) seat.latest.set(type, data)
    this.deliver(type, data, seat.card.id)
  }

  /** So the game can count on offset() in every listener, from the first message on. */
  private openEarly(seat: Seat): void {
    const { early } = seat
    seat.early = null
    for (const [type, data] of early ?? []) this.take(seat, type, data)
  }

  private deliver(type: string, data: unknown, from: string): void {
    for (const listener of [...this.listeners.get(type) ?? []]) this.hand(listener, data, from)
  }

  private hand(listener: Listener, data: unknown, from: string): void {
    safely(() => {
      const value = listener.check ? listener.check(data) : data
      if (value === undefined) return
      listener.fn(value as never, from)
    })
  }

  // ---- once a second -----------------------------------------------------

  private beat(): void {
    const now = this.now()
    const slept = now - this.lastBeat > ASLEEP
    this.lastBeat = now
    this.beats++
    for (const wire of this.wires) {
      // We could not have heard them, so they get two seconds to answer before they count as away.
      if (slept || wire.heard > now) wire.heard = now - SILENT + 2 * BEAT
      if (wire.seat) this.ping(wire)
      else if (this.beats % 5 === 0 && !(wire.again && this.isFull())) this.introduce(wire)
    }
    // In a tab that has been hidden for long, the browser calls only once a minute. That is not sleep.
    if (slept && globalThis.document?.visibilityState !== 'hidden') this.hurry()

    let together = false
    let missing = false
    for (const seat of [...this.seats.values()]) {
      this.review(seat)
      if (seat.early && now - seat.since > CLOCK_WAIT) this.openEarly(seat)
      if (seat.away && now - seat.awaySince > (seat.leaving ? BACK_SOON : FORGET)) this.drop(seat, true)
      if (seat.away) continue
      together = true
      missing ||= seat.others.some(id => id !== this.id && !this.seats.has(id))
    }
    this.dropDoubles()
    for (const net of this.nets) if (net.trouble === 'blocked' && now - net.troubleAt > OLD_NEWS) net.trouble = null

    if (together) {
      this.aloneSince = now
      this.startOverAfter = START_OVER
      this.startOverAt = now + START_OVER
    } else if (now > this.startOverAt) this.startOver(now)
    // Somebody we are with sees a person we do not: maybe only the next matchmaker knows them.
    if (!missing) this.missingSince = now
    if (now - this.aloneSince > ALONE || now - this.missingSince > ALONE) this.openNext()
    this.tell()
  }

  /** The network is back, or the laptop just woke: give it a moment, then do not wait politely. */
  private hurry(): void {
    this.startOverAt = Math.min(this.startOverAt, this.now() + ASLEEP)
  }

  /**
   * Whatever went wrong between here and the matchmakers, a fresh start fixes it. The
   * waits grow, and are never quite the same on both laptops, so that the two do not
   * keep knocking at the same moment and missing each other.
   */
  private startOver(now: number): void {
    this.startOverAt = now + this.startOverAfter * (1 + Math.random() / 2)
    this.startOverAfter = Math.min(this.startOverAfter * 2, START_OVER_AT_MOST)
    const old = this.nets.splice(0)
    for (const net of old) net.carrier?.close()
    for (const wire of [...this.wires]) this.hangUp(wire)
    for (const net of old) this.openNext(net)
  }

  private stateKey(): string {
    return `${this.state()} ${this.trouble()}`
  }

  private tell(): void {
    if (this.closed) return
    const peers = this.peers()
    const people = JSON.stringify(peers.map(({ id, player, name, look, away, since }) => [id, player, name, look, away, since]))
    if (people !== this.toldPeers) {
      this.toldPeers = people
      for (const fn of [...this.peerFns]) safely(() => fn(this.peers()))
    }
    const state = this.stateKey()
    if (state !== this.toldState) {
      this.toldState = state
      for (const fn of [...this.stateFns]) safely(() => fn(this.state(), this.trouble()))
    }
  }
}

const tidy = (hello: Hello) => ({ player: isId(hello.player) ? hello.player : '', name: cleanName(hello.name), look: cleanLook(hello.look) })

function asJson(data: unknown): string | null {
  try {
    return JSON.stringify(data) ?? 'null'
  } catch {
    return null
  }
}

/** A mistake in one listener is that listener's problem, never the link's. */
function safely(run: () => void): void {
  try {
    run()
  } catch (error) {
    console.error('link: a listener failed', error)
  }
}

function measure(seat: Seat, sent: number, theirs: number, now: number): void {
  const trip = now - sent
  if (trip < 0 || trip > FORGET) return
  const offset = theirs - (sent + trip / 2)
  const best = bestOf(seat.samples)
  // Two honest measurements cannot be this far apart: one of the clocks was set.
  if (best && Math.abs(offset - best.offset) > (trip + best.trip) / 2 + 50) seat.samples = []
  seat.samples.push({ offset, trip })
  if (seat.samples.length > 15) seat.samples.shift()
}

/** The quickest answer says the most about their clock. */
const bestOf = (samples: readonly Sample[]): Sample | undefined => samples.reduce<Sample | undefined>((best, s) => (best && best.trip <= s.trip ? best : s), undefined)

function tripOf(seat: Seat): number | null {
  const trips = seat.samples.slice(-5).map(sample => sample.trip).sort((a, b) => a - b)
  return trips.length ? trips[trips.length >> 1]! : null
}
