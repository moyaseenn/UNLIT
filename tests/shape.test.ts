import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { climbable, compare, layout, shapeOf, type Board } from '../src/world/shape'

const board: Board = { from: { x0: 0, x1: 3, y: 0 }, to: { x0: 8, x1: 11, y: 4.2 }, x0: 0.4, x1: 10.6 }
const mirrored: Board = { from: { x0: 8, x1: 11, y: 0 }, to: { x0: 0, x1: 3, y: 4.2 }, x0: 0.4, x1: 10.6 }

describe('shapeOf', () => {
  it('spells printed text one letter per block, one ledge per line', () => {
    const s = shapeOf('EAST\nWEST', true)
    expect(s.kind).toBe('text')
    expect(s.rows.map(r => r.map(c => c.text).join(''))).toEqual(['EAST', 'WEST'])
  })
  it('stands numbers in a list up as posts', () => {
    const s = shapeOf([5, 3, 8], false)
    expect(s.kind).toBe('posts')
    expect(s.rows[0]!.map(c => c.lift)).toEqual([0.625, 0.375, 1])
  })
  it('lights one plank for True and False', () => {
    expect(shapeOf(true, false).rows[0]!.map(c => !!c.off)).toEqual([false, true])
  })
})

describe('compare', () => {
  it('shows which letters are wrong', () => {
    expect(compare(shapeOf('Hello', true), shapeOf('HELLO!', true))[0]).toEqual(['same', 'other', 'other', 'other', 'other', 'missing'])
  })
})

describe('the climb', () => {
  it('is possible for every goal in the old deck, both ways round', () => {
    const file = ['src/content/deck/py1.json', '/private/tmp/claude-501/s/257038339302/scratchpad/lessons-full.json'].find(existsSync)
    if (!file) return
    const deck = JSON.parse(readFileSync(file, 'utf8'))
    const list = Array.isArray(deck) ? deck : deck.skills ?? Object.values(deck)
    let n = 0
    const bad: string[] = []
    for (const l of list) for (const s of l.stages ?? l.steps ?? []) {
      if (s.mode === 'git') continue
      for (const c of s.cases ?? s.checks ?? []) {
        if (c.want === undefined) continue
        const shape = shapeOf(c.want, s.mode !== 'function')
        for (const b of [board, mirrored]) {
          n++
          if (!climbable(layout(shape, b), b)) bad.push(`${l.id} ${s.name}: ${JSON.stringify(c.want)}`)
        }
      }
    }
    expect(n).toBeGreaterThan(1000)
    expect(bad.slice(0, 12)).toEqual([])
  })
})
