import { describe, expect, it } from 'vitest'
import { idleTurn, shifts, tell, together } from '../../src/stage/turn'

const turns = (...lines: number[]): Map<number, number> => { const m = new Map<number, number>(); for (const l of lines) m.set(l, (m.get(l) ?? 0) + 1); return m }

describe('a line in the wrong place', () => {
  // what the first beginner really wrote: Enter under a line that stands inside stays inside
  const thief = 'mood = hours * 2 - biscuits\nif mood >= 6:\n    print("You will do.")\nelse:\n    print("biscuit thief")\n    if rain:\n        print("Take the umbrella.")\n    else:\n        print("Go and look at the boats.")'

  it('the question that only a biscuit thief got to hear', () => {
    const walked = turns(1, 2, 3), s = shifts(thief, walked)[0]!
    expect([s.line, s.head, s.way]).toEqual([6, 4, 'in'])
    expect(s.code.split('\n').slice(5)).toEqual(['if rain:', '    print("Take the umbrella.")', 'else:', '    print("Go and look at the boats.")'])
    const it = tell(thief, s, walked)
    expect(it.say).toBe('Line 6 never got its turn. It stands inside the `else` on line 4.')
    expect(it.why).toBe('Line 2 got a yes, so I went in there. An `else` only opens when everything above it got a no.')
    expect(it.help).toContain('begins at the left edge')
  })

  it('a `return` that stands inside the loop leaves after the first round', () => {
    const code = 'def highest(notes):\n    best = 0\n    for note in notes:\n        if note > best:\n            best = note\n        return best\nprint(highest([3, 5]))', walked = turns(1, 7, 1, 2, 3, 4, 5, 6)
    const s = shifts(code, walked).find(x => x.line === 6 && x.head === 3)!
    expect(s.code.split('\n')[5]).toBe('    return best')
    expect(tell(code, s, walked).say).toBe('Line 6 says `return` inside the `for` on line 3, so I was gone after the first round.')
  })

  it('what comes under a `return` never comes', () => {
    const code = 'def moved(note):\n    if note == 0:\n        return 0\n        return note + up', walked = turns(1, 2, 3)
    expect(tell(code, shifts(code, walked)[0]!, walked).say).toBe('Line 4 never got its turn. Line 3 says `return`, and with that I am gone.')
    expect(idleTurn(code)!.line).toBe(4)
  })

  it('a line that goes round too often says how often', () => {
    const code = 'for note in tune:\n    print(note)\n    print(count)', walked = turns(1, 2, 3, 1, 2, 3, 1)
    expect(tell(code, shifts(code, walked).find(x => x.line === 3)!, walked).say).toBe('Line 3 got its turn twice. It stands inside the `for` on line 1.')
  })

  it('no piece is moved where the program could not be read any more', () => {
    // the first line of a block can't leave it, an `else` never moves alone, and nothing goes between an `if` and its `else`
    expect(shifts('if a:\n    print(1)\nelse:\n    print(2)')).toEqual([])
    expect(shifts('if a:\n    print(1)\n    print(2)\nelse:\n    print(3)')).toEqual([])
    // the same line in every branch stands there on purpose
    expect(shifts('if a:\n    print(1)\n    n = n - 1\nelse:\n    print(3)\n    n = n - 1', turns(1, 2, 3)).filter(s => s.line === 3)).toEqual([])
  })

  it('a question that is asked too late', () => {
    const code = 'if rain:\n    print("Take the umbrella.")\nelif rain and hours < 6:\n    print("Bed.")\nelse:\n    print("Boats.")\nprint(1)', walked = turns(1, 2, 7)
    const s = shifts(code, walked).find(x => x.way === 'below')!
    expect([s.line, s.head]).toEqual([3, 1])
    expect(s.code).toBe('if rain and hours < 6:\n    print("Bed.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Boats.")\nprint(1)')
    expect(tell(code, s, walked).say).toBe('Line 3 never got its turn. Line 1 got a yes first, and after a yes I skip the rest.')
    expect(tell(code, s, turns(1, 3, 6, 7)).say).toBe('When line 1 gets a yes, I never come as far as line 3.')
  })

  it('a function nobody calls', () => {
    expect(idleTurn('def moved(note):\n    return note + 1\nprint(3)')!.say).toBe('Line 1 teaches me `moved`, and no line ever calls it. So nothing in it happened.')
    expect(idleTurn('def moved(note):\n    return note + 1\nprint(moved(3))')).toBeNull()
  })

  it('a long night gives its first words away, a short one keeps them', () => {
    expect(together('He looked at the sky and left it at that.', 'Line 6 never got its turn.')).toBe('He looked at the sky and left it at that. Line 6 never got its turn.')
    expect(together('He says the same at 11 and at 5. Those are two different moods.', 'Line 8 never got its turn. Line 6 got a yes first, and after a yes I skip the rest.')).toBe('He says the same at 11 and at 5. Line 8 never got its turn. Line 6 got a yes first, and after a yes I skip the rest.')
    expect(together('The highest one is 10, above 9. It put up stairs all the same.', 'Line 11 says `return` inside the `for` on line 8, so I was gone after the first round.')).toBe('It put up stairs all the same. Line 11 says `return` inside the `for` on line 8, so I was gone after the first round.')
  })
})
