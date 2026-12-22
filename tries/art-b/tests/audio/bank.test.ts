/**
 * The store of made sounds: what is urgent is made first, nothing is made
 * twice, it never grows past its limit, and it goes on without its helper.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Bank, nearLoop, nearNote, type Delivery, type Order } from '../../src/audio/bank'
import { forge, type Spec } from '../../src/audio/forge'

const RATE = 48_000

/** Node has no sound buffers; the bank only needs their size and somewhere to put samples. */
class PaperBuffer {
  readonly numberOfChannels: number
  readonly length: number
  readonly sampleRate: number
  constructor(o: { numberOfChannels: number; length: number; sampleRate: number }) {
    this.numberOfChannels = o.numberOfChannels
    this.length = o.length
    this.sampleRate = o.sampleRate
  }
  copyToChannel(): void {}
}

/** A helper thread that answers when it is told to. */
class PaperHelper {
  onmessage: ((e: { data: Delivery }) => void) | null = null
  onerror: ((e: { preventDefault(): void }) => void) | null = null
  readonly orders: Order[] = []
  postMessage(o: Order): void {
    this.orders.push(o)
  }
  deliver(): void {
    const { id, spec, rate } = this.orders.shift()!
    this.onmessage!({ data: { id, channels: forge(spec, rate) } })
  }
  fail(): void {
    this.onerror!({ preventDefault: () => undefined })
  }
}

const note = (hz: number): Spec => ({ make: 'pluck', voice: 'pizz', hz, take: 0 })
const chord = (hz: number): Spec => ({ make: 'loop', voice: 'strings', hz })
const withHelper = () => {
  const helper = new PaperHelper()
  return { helper, bank: new Bank(RATE, helper as unknown as Worker) }
}

beforeEach(() => {
  vi.stubGlobal('AudioBuffer', PaperBuffer)
  vi.useFakeTimers()
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('the bank', () => {
  it('makes what is urgent first and nothing twice', () => {
    const { helper, bank } = withHelper()
    for (const hz of [200, 210, 220, 230]) bank.want(note(hz), true)
    bank.want(note(240))
    bank.want(note(240))
    bank.want(note(230))
    const made: number[] = []
    while (helper.orders.length) {
      made.push((helper.orders[0]!.spec as { hz: number }).hz)
      helper.deliver()
    }
    // Three were already on their way; then the urgent ones, in the order they were asked for.
    expect(made).toEqual([200, 210, 220, 240, 230])
    expect(bank.ready(note(240))).toBe(true)
  })

  it('hands over a sound at once if it has to, and keeps it', () => {
    const { helper, bank } = withHelper()
    const first = bank.get(note(300))
    expect(first.length).toBeGreaterThan(1000)
    expect(bank.get(note(300))).toBe(first)
    expect(helper.orders).toHaveLength(0)
  })

  it('goes on alone when the helper cannot start', () => {
    const { helper, bank } = withHelper()
    for (const hz of [200, 210, 220, 230]) bank.want(note(hz))
    helper.fail()
    vi.advanceTimersByTime(200)
    for (const hz of [200, 210, 220, 230]) expect(bank.ready(note(hz))).toBe(true)
  })

  it('lets go of what was not used for longest once it is full, and never of what it was just asked for', () => {
    const bank = new Bank(RATE, 'now')
    const favourite = chord(100)
    const kept = bank.get(favourite)
    let most = 0
    for (let i = 0; i < 160; i++) {
      bank.get(chord(110 + i))
      bank.get(favourite)
      most = Math.max(most, bank.size)
    }
    expect(most).toBeLessThanOrEqual(80 * 1024 * 1024)
    expect(bank.get(favourite)).toBe(kept)
    expect(bank.ready(chord(269))).toBe(true)
  })

  it('does not keep a phrase that will never be sung again', () => {
    const bank = new Bank(RATE, 'now')
    const phrase: Spec = { make: 'line', voice: 'ney', notes: [{ at: 0.02, lasts: 0.3, hz: 440, loud: 0.6 }] }
    bank.want(phrase)
    expect(bank.size).toBeGreaterThan(0)
    bank.take(phrase)
    expect(bank.size).toBe(0)
  })
})

describe('shared pitches', () => {
  it('are never stretched further than anyone would notice', () => {
    for (let hz = 60; hz < 3000; hz *= 1.013) {
      expect(Math.abs(12 * Math.log2(hz / nearNote(hz)))).toBeLessThanOrEqual(1.51)
      expect(Math.abs(12 * Math.log2(hz / nearLoop(hz)))).toBeLessThanOrEqual(2.51)
    }
  })
})
