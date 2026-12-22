/** Dealing: nothing comes back too soon, neighbours differ, and one seed means one deal. */
import { describe, expect, it } from 'vitest'
import { KINDS, pick, pickSome, remember, seeded, trackOf, type GuessPuzzle, type Level, type Puzzle, type PuzzleKind } from '../../src/play/puzzles'

const option = { text: '1', why: 'Because.' }

/** Three lessons with four programs each. Every program was cut into one puzzle of every kind. */
const pool: Puzzle[] = ['65-print', '65-names', '65-loops'].flatMap((lesson, l) =>
  [1, 2, 3, 4].flatMap(n => KINDS.map(kind => {
    const puzzle: Omit<GuessPuzzle, 'kind'> = {
      id: `${lesson}/${n}${kind[0]}`, lesson, lang: 'python', level: (1 + (n + l) % 3) as Level, secs: 20, stem: `${lesson}/${n}`,
      given: '', ask: '', mode: 'stdout', code: 'print(1)', check: {}, options: [option, option, option], right: 0,
    }
    // Dealing looks at the common fields only.
    return { ...puzzle, kind } as Puzzle
  })))

const ids = (puzzles: readonly Puzzle[]) => puzzles.map(p => p.id)

describe('seeded', () => {
  it('gives the same numbers for the same seed, all between 0 and 1', () => {
    const numbers = (seed: string | number) => {
      const rng = seeded(seed)
      return Array.from({ length: 50 }, rng)
    }
    expect(numbers('quay')).toEqual(numbers('quay'))
    expect(numbers('quay')).not.toEqual(numbers('quai'))
    expect(numbers(7)).toEqual(numbers('7'))
    expect(numbers(7).every(n => n >= 0 && n < 1)).toBe(true)
  })
})

describe('pick', () => {
  it('deals every puzzle once before any comes back', () => {
    const dealt = ids(pickSome(pool, pool.length, { rng: seeded('all') }))
    expect(new Set(dealt).size).toBe(pool.length)
  })

  it('starts again with the one played longest ago', () => {
    const seen = ids(pickSome(pool, pool.length, { rng: seeded('again') }))
    expect(pick(pool, { seen, rng: seeded(1) })!.id).toBe(seen[0])
    // Played once more just now, so the second one is the oldest.
    expect(pick(pool, { seen: remember(seen, seen[0]!), rng: seeded(1) })!.id).toBe(seen[1])
  })

  it('is the same on two laptops with the same seed and the same past', () => {
    const past = ids(pool.slice(0, 7))
    const deal = () => ids(pickSome(pool, 20, { seen: past, rng: seeded('race-12') }))
    expect(deal()).toEqual(deal())
  })

  it('keeps to the kinds and lessons it is asked for', () => {
    const some = pickSome(pool, 100, { kind: ['mend', 'hunt'], lessons: ['65-names'], rng: seeded(3) }).slice(0, 8)
    expect(new Set(some.map(p => p.kind))).toEqual(new Set<PuzzleKind>(['mend', 'hunt']))
    expect(new Set(some.map(p => p.lesson))).toEqual(new Set(['65-names']))
    expect(pick(pool, { kind: 'order', rng: seeded(3) })!.kind).toBe('order')
    expect(pick(pool, { lessons: ['66-heaps'], rng: seeded(3) })).toBeNull()
  })

  it('aims for a difficulty and takes the nearest when that runs out', () => {
    const hard = pool.filter(p => p.level === 3).length
    const levels = pickSome(pool, pool.length, { level: 3, rng: seeded(4) }).map(p => p.level)
    expect(levels.slice(0, hard).every(l => l === 3)).toBe(true)
    expect(levels[hard]).toBe(2)
    expect(levels.at(-1)).toBe(1)
  })

  it('never shows the same program twice within six deals while there are others', () => {
    for (let seed = 0; seed < 50; seed++) {
      const stems = pickSome(pool, 24, { rng: seeded(seed) }).map(p => p.stem)
      stems.forEach((stem, i) => expect(stems.slice(Math.max(0, i - 6), i)).not.toContain(stem))
    }
  })

  it('mixes lessons and kinds', () => {
    let sameLesson = 0
    let sameKind = 0
    for (let seed = 0; seed < 50; seed++) {
      const dealt = pickSome(pool, 24, { rng: seeded(seed) })
      dealt.slice(1).forEach((p, i) => {
        sameLesson += p.lesson === dealt[i]!.lesson ? 1 : 0
        sameKind += p.kind === dealt[i]!.kind ? 1 : 0
      })
    }
    // By pure chance a third of all neighbours would share a lesson and a fifth a kind.
    expect(sameLesson / (50 * 23)).toBeLessThan(0.17)
    expect(sameKind / (50 * 23)).toBeLessThan(0.1)
  })

  it('stops early when there is nothing to deal', () => {
    expect(pickSome([], 5, { rng: seeded(1) })).toEqual([])
  })
})

describe('trackOf', () => {
  it('reads the track from the lesson', () => {
    expect(['65-loops', '66-heaps', '67-maps', 'git-merge', 'ai-search', 'math-rank', 'ml-trees'].map(trackOf))
      .toEqual(['py1', 'py2', 'java', 'git', 'ai', 'math', 'ml'])
    expect(() => trackOf('68-more')).toThrow('no such lesson')
  })
})
