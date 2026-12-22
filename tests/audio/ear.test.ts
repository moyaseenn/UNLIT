/**
 * The measuring itself: every number about the sound of the game rests on
 * these few functions, so they are tried on sounds whose answers are known.
 */
import { describe, expect, it } from 'vitest'
import { forge } from '../../src/audio/forge'
import { Ear, health } from './ear'

const RATE = 48_000
const tone = (hz: number, loud: number, seconds = 2): Float32Array => Float32Array.from({ length: RATE * seconds }, (_, i) => loud * Math.sin((2 * Math.PI * hz * i) / RATE))
const both = (x: Float32Array) => ({ rate: RATE, left: x, right: x })

describe('the ear', () => {
  it('reads the broadcasters’ own test tone correctly', () => {
    const x = tone(997, 10 ** (-23 / 20), 4)
    expect(new Ear([x, x]).whole()).toBeCloseTo(-23, 1)
    expect(new Ear([x, x]).moment(1, 2)).toBeCloseTo(-23, 1)
    // One side alone is three decibels less.
    expect(new Ear([x]).whole()).toBeCloseTo(-26, 1)
  })

  it('leaves silences out of the whole', () => {
    const x = tone(997, 0.1, 12).fill(0, RATE * 6)
    expect(new Ear([x, x]).whole()).toBeCloseTo(-20, 0)
  })

  it('finds one wrong sample, and one step', () => {
    const one = tone(220, 0.2)
    one[30_000]! += 0.01
    expect(health(both(one)).clicks).toEqual([30_000 / RATE])
    const step = tone(220, 0.2)
    for (let i = 40_000; i < step.length; i++) step[i]! += 0.02
    const [at, ...more] = health(both(step)).clicks
    expect(at).toBeCloseTo(40_000 / RATE, 3)
    expect(more).toEqual([])
  })

  it('does not take a drum for a click', () => {
    const x = tone(110, 0.1)
    const drum = forge({ make: 'skin', voice: 'tek', hz: 73.4, take: 0 }, RATE)[0]!
    for (const [i, y] of drum.entries()) if (i + 20_000 < x.length) x[i + 20_000]! += y * 0.5
    expect(health(both(x)).clicks).toEqual([])
  })

  it('notices a push to one side, silence that is not silent, and nonsense', () => {
    expect(health(both(tone(220, 0.2).map(y => y + 0.01))).dc).toBeCloseTo(0.01, 4)
    expect(health(both(new Float32Array(100).fill(0.5))).first).toBe(0.5)
    expect(health(both(tone(220, 0.2))).broken).toBe(false)
    expect(health(both(new Float32Array(100).fill(NaN, 50, 51))).broken).toBe(true)
  })
})
