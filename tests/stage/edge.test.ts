import { expect, it } from 'vitest'
import { edgeOf } from '../../src/stage/edge'

const at = (code: string): number | null => { const rows = code.split('\n'), row = rows.pop()!; return edgeOf(rows, row) }

it('a word that belongs under its `if` goes back to where that one starts', () => {
  expect(at('if rain:\n    print("sleep")\n    elif sun')).toBe(0)
  expect(at('if rain:\n    print("sleep")\nelif sun:\n    print("walk")\n    else')).toBe(0)
  expect(at('if a:\n    print(1)\nelse:\n    if b:\n        print(2)\n        else')).toBe(4)
  expect(at('for n in row:\n    if n:\n        print(n)\n\n        else')).toBe(4)
  expect(at('try:\n    a = 1\n    except ValueError')).toBe(0)
})

it('one that stands right stays where it is', () => {
  expect(at('if a:\n    print(1)\nelse:\n    if b:\n        print(2)\n    else')).toBeNull()
  expect(at('if a:\n    print(1)\nelse')).toBeNull()
})

it('nothing to belong to, or something else than a road: nobody touches it', () => {
  expect(at('print(1)\n    else')).toBeNull()
  expect(at('if a:\n    print(1)\nelse:\n    print(2)\n    else')).toBeNull()
  expect(at('if a:\n    elsewhere')).toBeNull()
  expect(at('if a:\n    print({"else"')).toBeNull()
})
