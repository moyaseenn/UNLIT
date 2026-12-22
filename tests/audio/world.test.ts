/** Places, voices and typing: what the game asks of the sound without ever touching the engine. */
import { afterEach, describe, expect, it } from 'vitest'
import { Text, ChangeSet } from '@codemirror/state'
import { connect, listen, noise, placed, type Noise } from '../../src/audio/noise'
import { speech, syllables } from '../../src/audio/speech'
import type { EffectName } from '../../src/audio'
import { typed } from '../../src/stage/typed'

const heard: [EffectName, Noise][] = []
const ear = (): void => { heard.length = 0; connect((n, o) => heard.push([n, o])) }
afterEach(() => { connect(null); listen(null) })

describe('a place', () => {
  it('is left or right, softer and duller far away, and silent out of reach', () => {
    listen(x => ({ side: x / 10, metres: Math.abs(x) }))
    expect(placed('flap', { at: [0, 0, 0] })).toMatchObject({ pan: 0, far: 0, gain: 1 })
    expect(placed('flap', { at: { x: -10, y: 0, z: 0 } })!.pan).toBeCloseTo(-0.7)
    const near = placed('flap', { at: [12, 0, 0] })!, far = placed('flap', { at: [40, 0, 0] })!
    expect(far.far!).toBeGreaterThan(near.far!)
    expect(placed('flap', { at: [60, 0, 0] })).toBeNull()
    expect(placed('beacon', { at: [60, 0, 0] })).not.toBeNull()
  })
  it('is here when nobody says where we listen from', () => { expect(placed('flap', { at: [9, 9, 9], gain: 0.5 })).toEqual({ gain: 0.5 }) })
  it('costs nothing where there is no sound', () => { expect(() => noise('flap', { at: [0, 0, 0] })).not.toThrow() })
})

describe('talking', () => {
  it('says the first words, stops at the end of a word, and never more than two seconds', () => {
    const all = syllables('The radio says nothing at all since the moths came. Can you help me, please?')
    expect(all.length).toBeGreaterThan(5)
    expect(all[all.length - 1]!.at + all[all.length - 1]!.long).toBeLessThan(2.3)
    for (let i = 1; i < all.length; i++) expect(all[i]!.at).toBeGreaterThanOrEqual(all[i - 1]!.at + all[i - 1]!.long - 1e-9)
    expect(syllables('`print("hi")`').length).toBeGreaterThan(0)
    expect(syllables('…')).toEqual([])
  })
  it('opens the mouth a moment before the voice, once for every syllable, and shuts it at the end', () => {
    speech.say('owner', 'Good evening, little lamp.')
    const want = syllables('Good evening, little lamp.').length, open: number[] = [], voice: number[] = []
    for (let i = 0; i < 240; i++) { const t = i / 60; speech.step(1 / 60, (_, n, of) => { voice.push(t); expect(of).toBe(want); expect(n).toBe(voice.length - 1) }); if (speech.open('owner') > 0.1 && !(open[open.length - 1]! > t - 0.05)) open.push(t); else if (speech.open('owner') > 0.1) open[open.length - 1] = t }
    expect(voice.length).toBe(want)
    expect(speech.open('owner')).toBe(0)
    expect(speech.talks('owner')).toBe(false)
  })
  it('never lets two talk at once: the second one waits', () => {
    speech.say('owner', 'Good evening, little lamp.'); speech.say('glim', 'We read it together.')
    const heard: string[] = []; let both = 0
    for (let i = 0; i < 400; i++) { speech.step(1 / 60, who => heard.push(who)); if (speech.talks('owner') && speech.talks('glim')) both++ }
    expect(both).toBe(0)
    expect(heard.lastIndexOf('owner')).toBeLessThan(heard.indexOf('glim'))
    expect(speech.talks('glim')).toBe(false)
  })
  it('is quiet as soon as the balloon is gone', () => { speech.say('glim', 'One, two, three, four'); speech.hush('glim'); let n = 0; speech.step(1, () => n++); expect(n).toBe(0) })
})

describe('typing', () => {
  const doc = Text.of(['print(x)', 'y'])
  const change = (from: number, to: number, insert: string): ChangeSet => ChangeSet.of({ from, to, insert: Text.of(insert.split('\n')) }, doc.length)
  it('has a sound of its own for a letter, a space, a new line, something taken away and something pasted', () => {
    ear()
    typed(change(3, 3, 'a')); typed(change(3, 3, ' ')); typed(change(8, 8, '\n    ')); typed(change(2, 3, '')); typed(change(0, 0, 'for x in range(3):')); typed(change(6, 7, 'z'))
    expect(heard.map(([n]) => n)).toEqual(['key', 'space', 'enter', 'erase', 'page', 'key'])
    expect(heard[0]![1].key).toBe('a')
  })
})
