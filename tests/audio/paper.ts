/**
 * A sound card made of paper. It hears nothing, but it knows which nodes hang
 * together, what was asked of every knob, and when each sound begins and ends,
 * so that an hour of the game can be watched in a second, without a browser.
 *
 * It is as strict as a real one: a number that is not a number is an error.
 */
import type { Delivery, Order } from '../../src/audio/bank'
import type { Buf, Spec } from '../../src/audio/forge'

/** A made sound that remembers what it was made from. */
export class PaperBuffer {
  readonly numberOfChannels: number
  readonly length: number
  readonly sampleRate: number
  spec: Spec | null = null
  constructor(o: { numberOfChannels: number; length: number; sampleRate: number }) {
    this.numberOfChannels = o.numberOfChannels
    this.length = o.length
    this.sampleRate = o.sampleRate
  }
  get duration(): number {
    return this.length / this.sampleRate
  }
  copyToChannel(from: { spec?: Spec }): void {
    this.spec = from.spec ?? null
  }
}

/** What a sound would be, by its length alone, for tests that do not need to hear it. */
export function blankSound(spec: Spec, rate: number): Buf[] {
  const seconds = spec.make === 'line' ? spec.notes.at(-1)!.at + spec.notes.at(-1)!.lasts + 0.3
    : spec.make === 'loop' ? 4
    : spec.make === 'room' ? 1
    : spec.make === 'thing' ? spec.seconds || 0.6
    : spec.make === 'skin' ? 0.5 : 2
  return [{ length: Math.round(seconds * rate), spec } as unknown as Buf]
}

/** A helper thread that makes sounds when it is told to, and not before. */
export class PaperHelper {
  onmessage: ((e: { data: Delivery }) => void) | null = null
  onerror: ((e: { preventDefault(): void }) => void) | null = null
  readonly orders: Order[] = []
  private readonly make: (spec: Spec, rate: number) => Buf[]
  constructor(make: (spec: Spec, rate: number) => Buf[]) {
    this.make = make
  }
  postMessage(o: Order): void {
    this.orders.push(o)
  }
  deliver(): void {
    const { id, spec, rate } = this.orders.shift()!
    this.onmessage!({ data: { id, channels: this.make(spec, rate) } })
  }
  fail(): void {
    this.onerror!({ preventDefault: () => undefined })
  }
  /** For code that wants a real one. */
  get plugged(): Worker {
    return this as unknown as Worker
  }
}

const real = (...numbers: readonly number[]) => {
  for (const x of numbers) if (!Number.isFinite(x)) throw new TypeError('The provided float value is non-finite.')
}

export class PaperParam {
  readonly asked: { how: 'set' | 'target' | 'ramp' | 'cancel'; to: number; at: number }[] = []
  private readonly card: PaperCard
  private now: number
  constructor(card: PaperCard, value: number) {
    this.card = card
    this.now = value
  }
  get value(): number {
    return this.now
  }
  /** where it ends up once everything that was asked has happened */
  get lands(): number {
    return this.asked.findLast(a => a.how !== 'cancel')?.to ?? this.now
  }
  set value(to: number) {
    real(to)
    this.now = to
  }
  private ask(how: PaperParam['asked'][number]['how'], to: number, at: number): this {
    real(to, at)
    if (at < 0) throw new RangeError(`time ${at} is before the beginning`)
    this.asked.push({ how, to, at })
    this.card.asked++
    return this
  }
  setValueAtTime(to: number, at: number): this {
    return this.ask('set', to, at)
  }
  setTargetAtTime(to: number, at: number, slowly: number): this {
    real(slowly)
    if (slowly < 0) throw new RangeError(`${slowly} is no time at all`)
    return this.ask('target', to, at)
  }
  exponentialRampToValueAtTime(to: number, at: number): this {
    if (to === 0) throw new RangeError('a curve like that never reaches nothing')
    return this.ask('ramp', to, at)
  }
  cancelScheduledValues(at: number): this {
    return this.ask('cancel', 0, at)
  }
}

export class PaperNode {
  readonly kind: string
  readonly to = new Set<PaperNode>()
  protected readonly card: PaperCard
  constructor(card: PaperCard, kind: string) {
    this.card = card
    this.kind = kind
  }
  connect(to: PaperNode): PaperNode {
    this.to.add(to)
    this.card.wired.add(this)
    return to
  }
  disconnect(from?: PaperNode): void {
    if (from) this.to.delete(from)
    else this.to.clear()
    if (this.to.size === 0) this.card.wired.delete(this)
  }
}

export class PaperSource extends PaperNode {
  buffer: PaperBuffer | null = null
  loop = false
  readonly playbackRate: PaperParam
  onended: (() => void) | null = null
  starts = Infinity
  ends = Infinity
  constructor(card: PaperCard) {
    super(card, 'source')
    this.playbackRate = new PaperParam(card, 1)
  }
  start(at: number, from = 0): void {
    real(at, from)
    if (at < 0 || from < 0) throw new RangeError('no sound begins before the beginning')
    if (this.starts !== Infinity) throw new Error('a sound begins once')
    this.starts = at
    if (!this.loop) this.ends = Math.min(this.ends, Math.max(at, this.card.currentTime) + this.buffer!.duration / this.playbackRate.value)
    this.card.sources.push(this)
    this.card.going.add(this)
  }
  stop(at: number): void {
    real(at)
    if (this.starts === Infinity) throw new Error('a sound cannot stop before it begins')
    this.ends = Math.min(this.ends, at)
  }
}

/** Anything with knobs on it. */
const knobs: Record<string, Record<string, number>> = {
  Gain: { gain: 1 }, BiquadFilter: { frequency: 350, Q: 1, gain: 0, detune: 0 }, StereoPanner: { pan: 0 }, Delay: { delayTime: 0 },
  DynamicsCompressor: { threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25 }, WaveShaper: {}, Convolver: {},
}

export class PaperCard {
  currentTime = 0
  readonly sampleRate: number
  readonly destination: PaperNode
  /** every node that leads somewhere */
  readonly wired = new Set<PaperNode>()
  /** every sound that has been started, whether or not it is over */
  readonly sources: PaperSource[] = []
  /** how much has been asked of all knobs together */
  asked = 0
  /** those that have not ended yet, to be told when they do */
  readonly going = new Set<PaperSource>()

  constructor(sampleRate = 48_000) {
    this.sampleRate = sampleRate
    this.destination = new PaperNode(this, 'destination')
    for (const [name, has] of Object.entries(knobs)) {
      Object.assign(this, { [`create${name}`]: () => Object.assign(new PaperNode(this, name), Object.fromEntries(Object.entries(has).map(([knob, value]) => [knob, new PaperParam(this, value)]))) })
    }
  }
  createBufferSource(): PaperSource {
    return new PaperSource(this)
  }
  /** Lets time pass, and tells every sound that has ended that it has. */
  advance(to: number): void {
    this.currentTime = to
    for (const s of this.going) {
      if (s.ends > to) continue
      this.going.delete(s)
      s.onended?.()
    }
  }
  /** What is being heard at a moment. */
  heard(at: number): PaperSource[] {
    return this.sources.filter(s => s.starts <= at && s.ends > at)
  }
  /** For code that wants a real one. */
  get plugged(): BaseAudioContext {
    return this as unknown as BaseAudioContext
  }
}
