/** The list of moths: every one can be met, no two are alike, and every note teaches in plain words. */
import { describe, expect, it } from 'vitest'
import { MOTHS, mothOf, streetMoth } from '../../src/engine/explain/index.ts'
import { MOTHS as HIDDEN } from '../../src/play/puzzles.ts'
import { GIT } from './git-cases.ts'
import { JAVA } from './java-cases.ts'
import { badWords, bare } from './judge.ts'
import { PYTHON } from './python-cases.ts'

const alike = (values: string[]) => values.filter((v, i) => values.indexOf(v) !== i)

describe('the list', () => {
  it('has no two alike', () => {
    expect(alike(MOTHS.map(m => m.id))).toEqual([])
    expect(alike(MOTHS.map(m => m.name.toLowerCase()))).toEqual([])
    expect(alike(MOTHS.map(m => m.latin.toLowerCase()))).toEqual([])
    expect(alike(MOTHS.map(m => JSON.stringify([m.wings.shape, m.wings.pattern, m.wings.colours[0]])))).toEqual([])
    expect(alike(MOTHS.map(m => String(m.wings.seed)))).toEqual([])
  })

  it.each(MOTHS.map(m => [m.name, m] as const))('%s', (_, m) => {
    expect(m.id).toMatch(/^[a-z]+(-[a-z]+)*$/)
    expect(m.name.split(' ').length).toBeLessThanOrEqual(4)
    expect(m.latin).toMatch(/^[A-Z][a-z]+( [a-z]+){1,2}$/)
    for (const words of [m.kind, m.eats]) expect(badWords('it', `${words}.`, 12)).toEqual([])
    expect(badWords('the note', m.note, 48)).toEqual([])
    expect(bare(m.note).match(/[.:](?=\s+[A-Z`]|$)/g)).toHaveLength(2)
    for (const c of m.wings.colours) expect(c).toMatch(/^#[0-9a-f]{6}$/)
  })
})

describe('where they are met', () => {
  it('has a wrong program for every one that code lets out', () => {
    const met = new Set([...PYTHON, ...JAVA, ...GIT].map(t => t.species))
    expect(MOTHS.filter(m => m.met === 'code' && !met.has(m.id)).map(m => m.id)).toEqual([])
    expect([...met].filter(id => mothOf(id).id !== id)).toEqual([])
  })

  it('has a street puzzle for every one that only sits in the street', () => {
    const there = new Set([
      ...Object.keys(HIDDEN).map(moth => streetMoth({ kind: 'hunt', moth, code: '' })), streetMoth({ kind: 'order' }),
      streetMoth({ kind: 'guess', code: 'def greet():\n    print("hi")\nprint("yo")' }), streetMoth({ kind: 'step', code: 'n = 3\nn = n + 1\nprint(n)' }), streetMoth({ kind: 'guess', code: 'a = 2\nb = a * 2\na = 5\nprint(b)' }),
    ])
    expect(MOTHS.filter(m => m.met === 'street' && !there.has(m.id)).map(m => m.id)).toEqual([])
    expect(there).not.toContain('plain-moth')
    expect([...there].filter(id => mothOf(id).id !== id)).toEqual([])
  })

  it('gives the plain one for a name it does not know', () => {
    expect(mothOf('dragon').id).toBe('plain-moth')
    expect(streetMoth({ kind: 'hunt', moth: 'dragon' })).toBe('plain-moth')
  })
})
