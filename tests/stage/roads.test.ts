/** Why the flame goes where it goes, in Glim's words: one reason for every kind of line, and it has to be the true one. */
import { beforeAll, expect, test } from 'vitest'
import { whyRoad } from '../../src/stage/openers/carry'
import { toMoments } from '../../src/stage/script'
import { start } from '../python/start'

let python: Awaited<ReturnType<typeof start>>
beforeAll(async () => { python = await start() })

/** What Glim says when somebody guessed wrong at this line, the n-th time it stands there. */
function says(code: string, line: number, n = 1): string {
  const lines = code.split('\n'), moments = toMoments(python.demo(code, {}).trace); let seen = 0
  const at = moments.findIndex(m => m.kind === 'line' && m.line === line && ++seen === n), truth = moments.slice(at + 1).find(m => m.kind === 'line')?.line ?? 0
  return whyRoad(lines, moments[at]!, moments[at + 1], truth, 'python')
}

const LOOP = 'for key in ["brass", "iron", "gold"]:\n    print(key)\n    if key == "iron":\n        break\nprint("OPEN")'
test('one line after the other', () => { expect(says('print("SUN")\nprint("RAIN")', 1)).toBe('I read from the top down, one line after the other.'); expect(says('print("SUN")\nprint("RAIN")', 2)).toBe('That was the last line.') })
test('a loop', () => { expect(says(LOOP, 1)).toMatch(/one more/); expect(says(LOOP, 3)).toMatch(/False.*go back up to the loop/); expect(says(LOOP, 3, 2)).toMatch(/True.*go in/); expect(says(LOOP, 4)).toMatch(/`break` ends the loop/) })
test('a loop that is over', () => { expect(says('n = 1\nwhile n < 2:\n    n = n + 1\nprint(n)', 2, 2)).toMatch(/`False` now. So the loop is over/); expect(says('n = 1\nwhile n < 2:\n    n = n + 1\nprint(n)', 3)).toMatch(/last line inside the loop/) })
test('two ways', () => expect(says('if True:\n    print("A")\nelse:\n    print("B")\nprint("C")', 2)).toMatch(/one way already/))
test('something goes wrong', () => expect(says('try:\n    n = int("two")\nexcept ValueError:\n    print("ASK")', 2)).toMatch(/jump down to `except`/))
test('a name with a def', () => { const code = 'def twice(n):\n    return n * 2\nbox = twice(4)\nprint(box)'; expect(says(code, 1)).toMatch(/only learn the name/); expect(says(code, 3)).toMatch(/calls `twice`/); expect(says(code, 2)).toMatch(/gives something back/) })
test('a new one of a kind', () => expect(says('class Cup:\n    def __init__(self, drink):\n        self.drink = drink\nmine = Cup("tea")\nprint(mine.drink)', 4)).toMatch(/`__init__` runs first/))
test('one at a time', () => { const code = 'def count():\n    n = 2\n    while n > 0:\n        yield n\n        n = n - 1\nfor left in count():\n    print(left)'; expect(says(code, 6)).toMatch(/for the first one/); expect(says(code, 4)).toMatch(/waits here/); expect(says(code, 6, 2)).toMatch(/right after `yield`/) })
