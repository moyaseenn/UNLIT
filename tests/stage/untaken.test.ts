import { expect, it } from 'vitest'
import type { TraceEvent } from '../../src/engine/types'
import { unwalked } from '../../src/stage/untaken'

const walk = (...lines: number[]): TraceEvent[] => lines.map(l => ({ k: 'line', l, d: 0 }))

it('the road nobody took is dark, with its else', () => {
  const code = 'snow = 3\nif snow > 2:\n    print("SLED")\nelse:\n    print("BIKE")'
  expect(unwalked(code, walk(1, 2, 3))).toEqual([4, 5])
  expect(unwalked(code, walk(1, 2, 5))).toEqual([3])
})

it('a question nobody asked is dark, one that was asked is not', () => {
  const code = 'if age > 3:\n    print("CAT")\nelif age > 10:\n    print("OLD CAT")\nelse:\n    print("KITTEN")\nprint("MEOW")'
  expect(unwalked(code, walk(1, 2, 7))).toEqual([3, 4, 5, 6])
  expect(unwalked(code, walk(1, 3, 6, 7))).toEqual([2, 4])
})

it('nothing is dark where every line had its turn, and nothing before the first run', () => {
  const code = 'for n in [1, 2]:\n    if n > 1:\n        print("two")\n    else:\n        print("one")'
  expect(unwalked(code, walk(1, 2, 5, 1, 2, 3))).toEqual([])
  expect(unwalked(code, [])).toEqual([])
})
