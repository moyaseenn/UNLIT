/** Answers become programs, and an engine has the last word. */
import { describe, expect, it } from 'vitest'
import type { RunReport, Submission, Task, TraceEvent } from '../../src/engine/types'
import { canThrow, codeOf, cut, judge, momentOf, unpack, type HuntPuzzle, type MendPuzzle, type OrderPuzzle, type PackedTrack, type Puzzle } from '../../src/play/puzzles'

const packed: PackedTrack = {
  track: 'py1',
  lang: 'python',
  stems: [{
    lesson: '65-loops',
    mode: 'stdout',
    job: 'Add up the fish.',
    code: 'total = 0\nfor n in boxes:\n    total += n\nprint(total)',
    checks: [['boxes = [3, 4]', '', '7'], ['boxes = []', '', '0']],
    rows: [
      ['g', 1, 20, 1, ['4', 'That is the last box.'], ['7', '3 and 4 together.'], ['34', 'Numbers add up.']],
      ['m', 2, 25, [2, 9, 'boxes', 'total', 'n'], [3, 10, '+=', '=', '-=']],
      ['o', 1, 30, 1, '43210', 'total = n'],
      ['h', 1, 25, 3, '    total = n', 'lost', 'Keeps only the last box.', '0'],
      ['h', 1, 25, 1, 'total = 1', 'start', 'Starts one too high.'],
      ['s', 2, 24, 0, 3, 2, 'total', ['7', 'Line 3 has run twice.'], ['3', 'Once.'], ['0', 'The start.']],
    ],
  }],
}
const [guess, mend, order, hunt, second, step] = unpack(packed) as [Puzzle, MendPuzzle, OrderPuzzle, HuntPuzzle, HuntPuzzle, Puzzle]

/** An engine that passes one program only and remembers what it was asked. */
function only(right: string) {
  const asked: { task: Task; code: string }[] = []
  return {
    asked,
    async run(task: Task, { code }: Submission): Promise<RunReport> {
      asked.push({ task, code })
      return { ok: code === right, checks: [], trace: [], traceIndex: 0, work: 1, ms: 1 }
    },
  }
}
const program = packed.stems[0]!.code

describe('unpack', () => {
  it('gives every puzzle its own id and what they share', () => {
    expect(unpack(packed).map(p => p.id)).toEqual(['65-loops/1g', '65-loops/1m', '65-loops/1o', '65-loops/1h', '65-loops/1h2', '65-loops/1s'])
    expect(new Set(unpack(packed).map(p => `${p.stem} ${p.lang} ${p.given}`))).toEqual(new Set(['65-loops/1 python boxes = [3, 4]']))
  })

  it('asks in words', () => {
    expect(guess).toMatchObject({ ask: 'What will it say?', check: { setup: 'boxes = [3, 4]' }, right: 1 })
    expect(step).toMatchObject({ ask: 'Line 3 has run twice. What is in `total` now?', line: 3, nth: 2, name: 'total' })
  })

  it('cuts the holes out and plants the mistake', () => {
    expect(mend.parts).toEqual(['total = 0\nfor n in ', ':\n    total ', ' n\nprint(total)'])
    expect(hunt.code.split('\n')[2]).toBe('    total = n')
    expect(hunt.fix).toBe('    total += n')
    expect(hunt.task).toEqual({ id: '65-loops/1h', mode: 'stdout', checks: [{ setup: 'boxes = [3, 4]', want: '7' }, { setup: 'boxes = []', want: '0' }] })
  })

  it('knows which values give a mistake away', () => {
    expect(hunt.caught).toEqual([0])
    expect(second.caught).toEqual([0, 1])
  })

  it('hangs the values that give a mistake away', () => {
    const [quiet] = unpack({ ...packed, stems: [{ ...packed.stems[0]!, rows: [['h', 1, 25, 4, 'print(total or 7)', 'logic', 'No fish at all says 7.', '1']] }] })
    expect(quiet).toMatchObject({ given: 'boxes = []', caught: [1] })
  })

  it('hangs the lines in their first order, with the stranger among them', () => {
    expect(order.lines).toEqual(['total = n', 'print(total)', '    total += n', 'for n in boxes:', 'total = 0'])
    expect(order.extra).toBe(0)
    expect(order.answer.map(i => order.lines[i]).join('\n')).toBe(program)
  })

  it('refuses a hole that is not there', () => {
    expect(() => cut('a = 1', [{ line: 1, col: 4, fit: '2' }])).toThrow('hole does not match')
  })

  it('shows a function together with the line that uses it', () => {
    const [p] = unpack({ track: 'py1', lang: 'python', stems: [{
      lesson: '65-functions', mode: 'function', code: 'def twice(n):\n    return n * 2', checks: [['', 'twice(4)', 8]],
      rows: [['g', 1, 20, 0, ['8', 'a'], ['4', 'b'], ['44', 'c']]],
    }] })
    expect(p).toMatchObject({ mode: 'stdout', code: 'def twice(n):\n    return n * 2\nprint(twice(4))', check: {} })
  })

  it('tells Git which folder to start in', () => {
    const [p] = unpack({ track: 'git', lang: 'git', stems: [{
      lesson: 'git-start', mode: 'git', code: 'git status', checks: [['An empty folder.']], more: { exercise: 'git-start-1' },
      rows: [['g', 1, 20, 0, ['On branch main', 'a'], ['main', 'b'], ['Nothing at all.', 'c']]],
    }] })
    expect(p).toMatchObject({ mode: 'git', check: { call: 'git-start-1' }, given: 'An empty folder.', ask: "What will be in Git's last reply?" })
  })
})

describe('canThrow', () => {
  const [some, every, few] = unpack({ track: 'py1', lang: 'python', stems: [
    { lesson: '65-loops', mode: 'function', job: 'Twice.', code: 'def twice(n):\n    return n * 2', checks: [['', 'twice(1)', 2], ['', 'twice(2)', 4], ['', 'twice(3)', 6]], rows: [
      ['h', 1, 20, 2, '    return n + 2', 'sign', 'Adds.', '02'],
      ['h', 1, 20, 2, '    return 0', 'lost', 'Says nothing about n.'],
    ] },
    { lesson: '65-loops', mode: 'function', job: 'Twice.', code: 'def twice(n):\n    return n * 2', checks: [['', 'twice(1)', 2], ['', 'twice(2)', 4]], rows: [
      ['h', 1, 20, 2, '    return n + 2', 'sign', 'Adds.', '0'],
    ] },
  ] }) as [Puzzle, Puzzle, Puzzle]

  it('wants three values, and one that finds nothing wrong', () => {
    expect([some, every, few, guess, mend].map(canThrow)).toEqual([true, false, false, false, false])
  })
})

describe('judge', () => {
  it('knows which lantern is right, and why', async () => {
    const engine = only('')
    expect(await judge(guess, { choice: 1 }, engine)).toEqual({ ok: true, why: '3 and 4 together.' })
    expect(await judge(guess, { choice: 0 }, engine)).toEqual({ ok: false, why: 'That is the last box.' })
    expect(await judge(step, { choice: 0 }, engine)).toEqual({ ok: true, why: 'Line 3 has run twice.' })
    expect(engine.asked).toEqual([])
  })

  it('runs what the holes were filled with', async () => {
    const engine = only(program)
    expect((await judge(mend, { fills: ['boxes', '+='] }, engine)).ok).toBe(true)
    expect(await judge(mend, { fills: ['boxes'] }, engine)).toMatchObject({ ok: false, code: 'total = 0\nfor n in boxes:\n    total  n\nprint(total)' })
    expect(engine.asked[0]!.task).toBe(mend.task)
  })

  it('runs the lines as they hang, with the ones left out left out', async () => {
    const engine = only(program)
    expect((await judge(order, { order: order.answer }, engine)).ok).toBe(true)
    expect((await judge(order, { order: [0, 1, 2, 3, 4] }, engine)).code).toBe(order.lines.join('\n'))
  })

  it('takes one changed line or a whole program', async () => {
    const engine = only(program)
    expect((await judge(hunt, { line: 3, text: '    total += n' }, engine)).ok).toBe(true)
    expect((await judge(hunt, { line: 4, text: 'print(n)' }, engine)).ok).toBe(false)
    expect((await judge(second, { code: program }, engine)).ok).toBe(true)
  })

  it('refuses an answer of the wrong shape', async () => {
    const engine = only(program)
    await expect(judge(guess, { fills: [] }, engine)).rejects.toThrow('no answer to 65-loops/1g')
    await expect(judge(mend, { order: [] }, engine)).rejects.toThrow('no answer to 65-loops/1m')
    expect(() => codeOf(order, { choice: 1 })).toThrow('no answer to 65-loops/1o')
  })
})

describe('momentOf', () => {
  const line = (l: number, d = 0): TraceEvent => ({ k: 'line', l, d })
  const set = (n: string, r: string): TraceEvent => ({ k: 'set', n, v: { t: 'int', r }, d: 0 })
  const story = [line(1), set('total', '0'), line(2), set('n', '3'), line(3), set('total', '3'), line(2), set('n', '4'), line(3), set('total', '7'), line(2), line(4)]

  it('stops when the line has finished, not when it starts', () => {
    expect(story.slice(0, momentOf(story, { line: 3, nth: 1 })).at(-1)).toEqual(set('total', '3'))
    expect(story.slice(0, momentOf(story, { line: 3, nth: 2 })).at(-1)).toEqual(set('total', '7'))
  })

  it('takes the last line to be finished at the end', () => {
    expect(momentOf(story, { line: 4, nth: 1 })).toBe(story.length)
  })

  it('does not count lines inside a function', () => {
    const deep = [line(4), line(3, 1), line(3, 1), line(5), set('x', '1')]
    expect(momentOf(deep, { line: 3, nth: 1 })).toBe(deep.length)
    expect(momentOf(deep, { line: 4, nth: 1 })).toBe(3)
  })
})
