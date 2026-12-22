/**
 * The face the rest of the game talks to. How it sounds in a real browser is
 * measured by live.ts; this is about never being in the way: a machine that
 * cannot make a sound plays the same game, only quieter.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectNames, sound, type EffectName, type EffectOptions, type MusicOptions, type Scene, type StageSound } from '../../src/audio'

const scenes: readonly Scene[] = ['title', 'street', 'code', 'boss', 'race', 'map', 'shop', 'ending']
const odd: readonly unknown[] = [undefined, null, NaN, Infinity, -Infinity, -1, 0.5, 1e300, '', 'moth', {}, [], true]

describe('the sound of the game, on a machine that has none', () => {
  const complaints = vi.spyOn(console, 'error')
  afterEach(() => complaints.mockClear())

  it('has a name for everything that happens', () => {
    const asked = ('key space enter erase run hop call back hang say lamp miss hatch catch mend floor beacon gold step jump land bounce swing ember ladder door lift tram ferry '
      + 'wing roar beam eye uiMove uiPick uiBack wave tick win lose page bell purr').split(' ') as EffectName[]
    for (const name of asked) expect(effectNames).toContain(name)
    expect(new Set(effectNames).size).toBe(effectNames.length)
  })

  it('takes every call and does nothing', () => {
    sound.unlock()
    for (const scene of scenes) sound.music(scene, { island: 'cogwick', lit: 0.4, voices: 3, round: 2 })
    for (const name of effectNames) sound.play(name)
    for (const stage of ['run', 'pass', 'fail', 'lit', 'dial', 'open', 'moth', 'right', 'wrong', 'paper', 'ticket'] satisfies StageSound[]) sound.stage(stage, 2)
    sound.setVolume('music', 0.2)
    sound.suspend()
    sound.resume()
    const { notes } = sound
    notes.line(0, 1)
    notes.call(1)
    notes.back(0)
    notes.read()
    notes.make()
    notes.hang()
    notes.letter()
    notes.test(true)
    notes.stop()
    sound.unlock()
    expect(complaints).not.toHaveBeenCalled()
  })

  it('shrugs at nonsense', () => {
    for (const x of odd) {
      sound.play(x as EffectName, { n: x } as EffectOptions)
      sound.play('lamp', { n: x, of: x, pan: x, gain: x } as EffectOptions)
      sound.music(x as Scene)
      sound.music('street', { island: x, lit: x, voices: x, round: x } as MusicOptions)
      sound.setVolume(x as 'music', 1)
      sound.setVolume('effects', x as number)
      sound.stage(x as StageSound, x as number)
    }
    expect(complaints).not.toHaveBeenCalled()
  })
})
