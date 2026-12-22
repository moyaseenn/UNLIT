/**
 * Keeps the sounds that have been made, and has the next ones made in time.
 *
 * Making a note takes a few thousandths of a second, which is too long to do in
 * the middle of a frame, so a helper thread does it while there is still a bar
 * to go. If the helper cannot start, notes are made here, one at a time.
 */
import { forge, rateFor, type Buf, type Spec } from './forge'

export interface Order {
  id: string
  spec: Spec
  rate: number
}

export interface Delivery {
  id: string
  channels: Buf[]
}

/** Past this, whatever has gone unplayed longest is let go. One island with every light on needs about two thirds of it. */
const ROOM = 80 * 1024 * 1024

/** Orders the helper may have at once. Few, so that something urgent never waits behind a long line. */
const HANDS = 3

/** 'soon' makes sounds here between frames; 'now' makes them the moment they are asked for, for writing sound to a file. */
export type Maker = Worker | 'soon' | 'now'

export class Bank {
  private readonly rate: number
  private maker: Maker
  private readonly made = new Map<string, AudioBuffer>()
  /** needed within a bar or two */
  private readonly urgent = new Map<string, Spec>()
  /** good to have */
  private readonly idle = new Map<string, Spec>()
  private readonly out = new Map<string, Spec>()
  private bytes = 0
  private ticking = false
  private silence: AudioBuffer | undefined

  constructor(rate: number, maker: Maker) {
    this.rate = rate
    this.maker = maker
    if (typeof maker === 'string') return
    maker.onmessage = (e: MessageEvent<Delivery>) => {
      const spec = this.out.get(e.data.id)
      this.out.delete(e.data.id)
      if (spec && !this.made.has(e.data.id)) this.keep(e.data.id, spec, e.data.channels)
      this.pump()
    }
    maker.onerror = e => {
      // A page that forbids helpers still gets its music, only made by itself.
      e.preventDefault()
      this.maker = 'soon'
      for (const [id, spec] of this.out) this.urgent.set(id, spec)
      this.out.clear()
      this.pump()
    }
  }

  /** Bytes of sound being kept. */
  get size(): number {
    return this.bytes
  }

  /** Ask for a sound that will be needed soon, or one that would be good to have. */
  want(spec: Spec, whenever = false): void {
    const id = JSON.stringify(spec)
    if (this.made.has(id) || this.out.has(id)) return
    if (this.maker === 'now') {
      this.keep(id, spec, forge(spec, this.rate))
      return
    }
    if (whenever) {
      if (!this.urgent.has(id)) this.idle.set(id, spec)
    } else {
      this.idle.delete(id)
      this.urgent.set(id, spec)
    }
    this.pump()
  }

  /** Forgets what would only have been good to have, because now something else would be. */
  forget(): void {
    this.idle.clear()
  }

  /** Whether a sound is there; if it is not, it is on its way. */
  ready(spec: Spec): boolean {
    const id = JSON.stringify(spec)
    if (!this.made.has(id)) this.want(spec)
    return this.made.has(id)
  }

  /** Somebody makes the sounds beside the picture. Then none is ever made here, or the picture would stop for it: one that's missing is ordered and can't be heard this once. */
  get beside(): boolean {
    return typeof this.maker !== 'string'
  }

  /** The sound, now. */
  get(spec: Spec): AudioBuffer {
    const id = JSON.stringify(spec)
    const known = this.made.get(id)
    if (known) {
      // Moving it to the back of the line marks it as used just now.
      this.made.delete(id)
      this.made.set(id, known)
      return known
    }
    if (this.beside) {
      this.want(spec)
      return (this.silence ??= new AudioBuffer({ numberOfChannels: 1, length: 64, sampleRate: this.rate }))
    }
    this.urgent.delete(id)
    this.idle.delete(id)
    return this.keep(id, spec, forge(spec, this.rate))
  }

  /** The same, for something that will never be asked for again. */
  take(spec: Spec): AudioBuffer {
    const buffer = this.get(spec)
    if (this.made.delete(JSON.stringify(spec))) this.bytes -= weigh(buffer)
    return buffer
  }

  private keep(id: string, spec: Spec, channels: Buf[]): AudioBuffer {
    const buffer = new AudioBuffer({ numberOfChannels: channels.length, length: channels[0]!.length, sampleRate: rateFor(spec, this.rate) })
    channels.forEach((c, i) => buffer.copyToChannel(c, i))
    this.made.set(id, buffer)
    this.bytes += weigh(buffer)
    for (const [old, b] of this.made) {
      if (this.bytes <= ROOM || old === id) break
      this.made.delete(old)
      this.bytes -= weigh(b)
    }
    return buffer
  }

  /** The next thing to make: what is urgent first. */
  private next(): [string, Spec] | undefined {
    for (const line of [this.urgent, this.idle]) {
      const first = line.entries().next()
      if (first.done) continue
      line.delete(first.value[0])
      return first.value
    }
    return undefined
  }

  private pump(): void {
    if (typeof this.maker !== 'string') {
      while (this.out.size < HANDS) {
        const order = this.next()
        if (!order) return
        const [id, spec] = order
        this.out.set(id, spec)
        this.maker.postMessage({ id, spec, rate: this.rate } satisfies Order)
      }
      return
    }
    // Without a helper: one sound per turn of the event loop, so frames can slip in between.
    if (this.ticking) return
    this.ticking = true
    setTimeout(() => {
      this.ticking = false
      const order = this.next()
      if (!order) return
      const [id, spec] = order
      if (!this.made.has(id)) this.keep(id, spec, forge(spec, this.rate))
      this.pump()
    }, 12)
  }
}

const weigh = (b: AudioBuffer) => b.length * b.numberOfChannels * 4

/** Sounds that many tunes and effects share are made at a few pitches only, this many semitones apart, and stretched to the ones between. */
const grid = (apart: number) => (hz: number): number => Math.round(110 * 2 ** ((Math.round((12 * Math.log2(hz / 110)) / apart) * apart) / 12) * 100) / 100

export const nearNote = grid(3)
export const nearLoop = grid(5)
