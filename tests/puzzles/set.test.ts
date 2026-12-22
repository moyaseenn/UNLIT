/**
 * The stored set as the game loads it: enough of everything, readable, and
 * nothing that gives the answer away. Whether Python and Java puzzles hold is
 * proved by running them, which is what tools/puzzles/verify.mjs is for. Git
 * runs without a page, so a sample of it is judged here.
 */
import { describe, expect, it } from 'vitest'
import outline from '../../src/content/deck/outline.json'
import { walk } from '../../src/content/path'
import { demo, run } from '../../src/engine/git/core'
import { KINDS, loadFor, loadTrack, pickSome, seeded, trackOf, TRACKS, type PuzzleKind } from '../../src/play/puzzles'
import { prove, type Judging } from '../../tools/puzzles/prove'
import { trouble } from '../../tools/puzzles/rules'
import { bulk } from '../../tools/puzzles/words'

const all = (await Promise.all(TRACKS.map(loadTrack))).flat()
const guesses = all.filter(p => p.kind === 'guess')
/** Every lesson of the deck, and the building that the road made out of half of the first one. */
const lessons = [...outline.map(l => l.id), '65-names']

describe('the stored set', () => {
  it.each(TRACKS)('has every lesson of %s, in walking order', async track => {
    const own = [...new Set((await loadTrack(track)).map(p => p.lesson))]
    expect(own).toEqual(walk.filter(id => trackOf(id) === track && lessons.includes(id)))
  })

  it('has as many of each kind as every lesson needs', () => {
    const least: Partial<Record<PuzzleKind, number>> = { guess: 6, mend: 6, order: 4, hunt: 4 }
    const short = lessons.flatMap(id => {
      const own = all.filter(p => p.lesson === id)
      return KINDS.filter(k => own.filter(p => p.kind === k).length < (least[k] ?? 0)).map(k => `${id} ${k}`)
    })
    expect(short).toEqual([])
  })

  it('has no two puzzles with the same id', () => {
    expect(new Set(all.map(p => p.id)).size).toBe(all.length)
  })

  it('reads well and fits on the stage', () => {
    expect(all.flatMap(p => trouble(p).map(words => `${p.id} ${words}`))).toEqual([])
  })

  it('hides the right answer in every place alike', () => {
    for (const at of [0, 1, 2]) {
      const share = guesses.filter(p => p.right === at).length / guesses.length
      expect(share).toBeGreaterThan(0.28)
      expect(share).toBeLessThan(0.39)
    }
  })

  it('does not give the right answer away by its length', () => {
    const size = (p: (typeof guesses)[number]) => p.options.map(o => bulk(o.text))
    const longest = guesses.filter(p => size(p)[p.right] === Math.max(...size(p)) && size(p).filter(s => s === Math.max(...size(p))).length === 1)
    const shortest = guesses.filter(p => size(p)[p.right] === Math.min(...size(p)) && size(p).filter(s => s === Math.min(...size(p))).length === 1)
    expect(longest.length / guesses.length).toBeLessThan(0.4)
    expect(shortest.length / guesses.length).toBeLessThan(0.4)
  })

  it('deals a mixed row for a few lessons at once', async () => {
    const pool = await loadFor(['65-loops', 'git-merge', '66-queues'])
    expect(new Set(pool.map(p => p.lang))).toEqual(new Set(['python', 'git']))
    const row = pickSome(pool, 12, { rng: seeded('row') })
    expect(new Set(row.map(p => p.lesson)).size).toBe(3)
    expect(new Set(row.map(p => p.stem)).size).toBeGreaterThan(9)
  })
})

describe('Git puzzles, judged by the engine', () => {
  const git: Judging = {
    run: (task, { code }) => run(task, { code }, false),
    demo: (_mode, code, check) => demo(check?.call, code),
  }
  const sample = pickSome(all.filter(p => p.lang === 'git'), 40, { rng: seeded('git') })

  it.each(sample)('$id', async puzzle => {
    expect(await prove(puzzle, git)).toEqual([])
  })
})
