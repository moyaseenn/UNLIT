import { describe, expect, it } from 'vitest'
import { list, num, shape, text, whole } from '../../src/net/check'
import { MOST, MOST_FAST, NO_NAME, WIRE, cleanLook, cleanName, isType, read, tame, write } from '../../src/net/wire'

const card = { v: WIRE, id: 'abcd1234', boot: 5, player: '', name: 'Sam', look: { coat: 'amber' } }

describe('messages', () => {
  it('come back as they were sent', () => {
    for (const frame of [
      ['h', card], ['p', 1, 2, 3, ['abcd']], ['q', 1, 2, 3, 4], ['m', 1, 2, 'wave', { hand: 'left', n: [1, 2.5, null, true] }], ['f', 7, '~pos', [1, 2, 3]], ['b', 0],
    ] as const) expect(read(write(frame as never))).toEqual(frame)
  })

  it('are dropped when they are anything else', () => {
    const bad: unknown[] = [
      undefined, null, 7, {}, new ArrayBuffer(8), '', 'hello', '{}', '[', '[]', '["x"]', '["h"]', '["h",{}]', '["h",{"v":1,"id":"<b>","boot":1}]',
      '["m",1,2,"wave"', '["m",-1,2,"wave",1]', '["m",1,2.5,"wave",1]', '["m",1,2,"two words",1]', '["m",1,2,"~pos",1]', '["m",1,2,"wave",1e999]',
      '["f",1,"pos",1]', '["p",1,2,3]', '["p",1e300,2,3,[]]', '["q","1",2,3,4]', '["b","0"]', `["m",1,2,"wave",${'['.repeat(60_000)}`,
      `["m",1,2,"wave",${'['.repeat(100)}${']'.repeat(100)}]`, `["m",1,2,"wave","${'x'.repeat(MOST)}"]`, `["f",1,"~pos","${'x'.repeat(MOST_FAST)}"]`,
      `["m",1,2,"wave",[${'0,'.repeat(30_000)}0]]`,
    ]
    for (const text of bad) expect(read(text), String(text).slice(0, 60)).toBeNull()
  })

  it('survive any amount of nonsense without throwing', () => {
    const pieces = ['[', ']', '{', '}', '"m"', '"h"', '"f"', ',', '1', '-1', '1e999', 'null', '"wave"', '"~pos"', '"__proto__"', ':', '"id"', '<img src=x>']
    let seed = 1
    const roll = () => (seed = (seed * 48271) % 2147483647) / 2147483647
    for (let i = 0; i < 5_000; i++) {
      const text = Array.from({ length: 1 + Math.floor(roll() * 12) }, () => pieces[Math.floor(roll() * pieces.length)]).join('')
      expect(() => read(text)).not.toThrow()
      expect(() => read(`["m",1,1,"wave",${text}]`)).not.toThrow()
    }
  })

  it('cannot carry a key that steers JavaScript', () => {
    const frame = read('["m",1,1,"wave",{"__proto__":{"admin":true},"constructor":1,"a":{"prototype":2,"b":3}}]')
    expect(frame).toEqual(['m', 1, 1, 'wave', { a: { b: 3 } }])
    expect(Object.keys((frame as unknown[])[4] as object)).toEqual(['a'])
  })

  it('have types that are short words, marked or not', () => {
    for (const yes of ['wave', '~pos', '=code', 'match.deal', 'a']) expect(isType(yes), yes).toBe(true)
    for (const no of ['', '~', '1a', 'two words', 'x"y', '<b>', 'x'.repeat(40), '~=a', null, 3]) expect(isType(no), String(no)).toBe(false)
  })

  it('may not be bigger or deeper than anything the game sends', () => {
    expect(tame({ a: [1, 'x', null, { b: false }] })).toBe(true)
    expect(tame(Infinity)).toBe(false)
    let deep: unknown = 1
    for (let i = 0; i < 30; i++) deep = [deep]
    expect(tame(deep)).toBe(false)
  })
})

describe('names', () => {
  it('keep every alphabet', () => {
    for (const name of ['Sam', 'Zoë', 'مريم', 'Łukasz', '小明', 'Anne-Marie', 'Sam 2']) expect(cleanName(name)).toBe(name)
    expect(cleanName("O'Neil")).toBe('O’Neil')
  })

  it('cannot be markup, however they are put on a page', () => {
    expect(cleanName('<img src=x onerror=alert(1)>')).toBe('img srcx onerror')
    expect(cleanName('"><script>')).toBe('script')
    expect(cleanName('&lt;b&gt;')).toBe('ltbgt')
    for (const name of ['a\u202Eb', 'a\u0000b', 'a\u200Bb', 'a\nb']) expect(cleanName(name)).toBe('ab')
  })

  it('have an end and are never empty', () => {
    expect(Array.from(cleanName('x'.repeat(500)))).toHaveLength(16)
    expect(cleanName('a' + '\u0301'.repeat(50)).length).toBeLessThan(5)
    for (const none of ['', '   ', '<<<>>>', null, 7, {}, undefined]) expect(cleanName(none)).toBe(NO_NAME)
  })
})

describe('looks', () => {
  it('are short words by short names and nothing else', () => {
    expect(cleanLook({ coat: 'amber', 'hat-2': '#ffcc00', bad: '<b>', 'two words': 'x', n: 7, long: 'x'.repeat(41) })).toEqual({ coat: 'amber', 'hat-2': '#ffcc00' })
    for (const none of [null, 'x', [1], 4]) expect(cleanLook(none)).toEqual({})
    expect(Object.keys(cleanLook(Object.fromEntries(Array.from({ length: 99 }, (_, i) => [`k${i}`, 'v']))))).toHaveLength(32)
  })
})

describe('checks', () => {
  const hit = shape({ target: text(5), power: num(0, 100), marks: list(whole(1, 3), 2) })
  it('answer with exactly the fields asked for', () => {
    expect(hit({ target: 'moth', power: 5.5, marks: [1, 3], extra: 1 })).toEqual({ target: 'moth', power: 5.5, marks: [1, 3] })
  })
  it('answer undefined to anything else', () => {
    for (const bad of [null, [], 'x', {}, { target: 'moths!', power: 1, marks: [] }, { target: 'm', power: 101, marks: [] }, { target: 'm', power: 1, marks: [4] }, { target: 'm', power: 1, marks: [1, 1, 1] }]) expect(hit(bad)).toBeUndefined()
  })
})
