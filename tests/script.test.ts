import { describe, expect, it } from 'vitest'
import { tempo, toMoments } from '../src/stage/script'
import type { TraceEvent, Val } from '../src/engine/types'

const int = (n: number): Val => ({ t: 'int', r: String(n) })

describe('toMoments', () => {
  it('keeps the state after every line', () => {
    const events: TraceEvent[] = [
      { k: 'set', n: 'given', v: int(3), d: 0 },
      { k: 'line', l: 1, d: 0 },
      { k: 'set', n: 'total', v: int(3), d: 0 },
      { k: 'line', l: 2, d: 0 },
      { k: 'out', s: '3\n' },
    ]
    const m = toMoments(events)
    expect(m.map(x => x.kind)).toEqual(['start', 'line', 'line'])
    expect(m[0]!.frames[0]!.names.get('given')!.r).toBe('3')
    expect(m[1]!.frames[0]!.names.get('total')!.r).toBe('3')
    expect(m[1]!.screen).toBe('')
    expect(m[2]!.screen).toBe('3\n')
  })

  it('dives into a call and lands back on the line that made it', () => {
    const events: TraceEvent[] = [
      { k: 'line', l: 4, d: 0 },
      { k: 'call', fn: 'double', l: 1, d: 1, args: [['n', int(4)]] },
      { k: 'line', l: 2, d: 1 },
      { k: 'ret', fn: 'double', v: int(8), d: 1 },
      { k: 'set', n: 'x', v: int(8), d: 0 },
    ]
    const m = toMoments(events)
    expect(m[2]!.frames).toHaveLength(2)
    expect(m[2]!.frames[1]!.names.get('n')!.r).toBe('4')
    const back = m[4]!
    expect(back.kind).toBe('return')
    expect(back.line).toBe(4)
    expect(back.frames).toHaveLength(1)
    expect(back.frames[0]!.names.get('x')!.r).toBe('8')
  })

  it('does not change the past when a name changes later', () => {
    const m = toMoments([
      { k: 'line', l: 1, d: 0 },
      { k: 'set', n: 'a', v: int(1), d: 0 },
      { k: 'line', l: 2, d: 0 },
      { k: 'set', n: 'a', v: int(2), d: 0 },
    ])
    expect(m[1]!.frames[0]!.names.get('a')!.r).toBe('1')
    expect(m[2]!.effects[0]).toMatchObject({ k: 'set', was: { r: '1' } })
  })
})

describe('tempo', () => {
  it('is steady for short runs and fits long runs in the budget', () => {
    expect(tempo(5)).toEqual([460, 460, 460, 460, 460])
    const long = tempo(300)
    expect(long[0]).toBe(460)
    expect(long.at(-1)!).toBeLessThan(40)
    expect(long.reduce((a, b) => a + b, 0)).toBeLessThan(7000 + 300 * 14)
  })
})
