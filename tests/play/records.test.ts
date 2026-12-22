/** Counting lines the fair way, and what two players see of each other. */
import { describe, expect, it, vi } from 'vitest'
import { compare, countLines, isLitIn, meet, peopleMet, readSummary, recordsOf, summaryOf } from '../../src/play/records'
import { addPlayer, EMPTY_SAVE, merge, newPlayer, typeDraft, win, type Player, type Run } from '../../src/play/progress'
import { randomPlay, rngFrom } from './random'

vi.setConfig({ testTimeout: 60_000 })

const at = (now: number) => ({ now, who: 'd1.0' })
const NIGHT = 1_797_800_000_000

describe('counting lines', () => {
  const python: [string, number][] = [
    ['print("hi")', 1],
    ['', 0],
    ['\n\n   \n', 0],
    ['# a note\nx = 1  # another\n\nprint(x)', 2],
    ['total = 0\nfor w in crates:\n    total += w\nprint(total)', 4],
    ['a = 1; b = 2; print(a + b)', 3],
    ['a = 1;', 1],
    ['for w in crates: total += w', 2],
    ['if x: y = 1\nelse: y = 2', 4],
    ['if x:  # why\n    y = 1', 2],
    ['while chunk := read(): use(chunk)', 2],
    ['f = lambda a: a + 1', 1],
    ['if f(lambda a: a): go()', 2],
    ['x: int = 5', 1],
    ['menu = {\n    "tea": 2,\n    "bread": 3,\n}', 3],
    ['menu = {"tea": 2, "bread": 3}', 1],
    ['print("a; b: c # d")', 1],
    ['print(\'it\\\'s; fine\')', 1],
    ['text = """one\ntwo\n\nthree; four"""\nprint(text)', 4],
    ['x = "never closed\nprint(1); print(2)', 3],
    ['naïve = 1\nñ()', 2],
    ['def f(a: int) -> int: return a', 2],
    ['class Boat: pass', 2],
    ['s = f"{d["k"]}"', 1],
  ]
  it.each(python)('python %j is %i', (code, lines) => expect(countLines(code, 'python')).toBe(lines))

  const java: [string, number][] = [
    ['int a = 1;\nint b = 2;', 2],
    ['int a = 1; int b = 2;', 2],
    ['for (int i = 0; i < n; i++) {\n  sum += i;\n}', 2],
    ['if (x) { return 1; }', 2],
    ['if (x) {\n  return 1;\n} else {\n  return 2;\n}', 4],
    ['int[] a = {1, 2, 3};', 1],
    ['int[] a = new int[] { 1, 2 };', 1],
    ['// note\n/* long\n note; { */ int a = 1;', 1],
    ['char q = \'"\'; char s = \';\';', 2],
    ['String s = """\n  one; two\n  """;\nprint(s);', 3],
    ['return x == 1 ? "a;" : "b{c";', 1],
    ['/* never closed', 0],
  ]
  it.each(java)('java %j is %i', (code, lines) => expect(countLines(code, 'java')).toBe(lines))

  const git: [string, number][] = [
    ['git add .\ngit commit -m "one; two && three"', 2],
    ['git add . && git commit -m "x"', 2],
    ['# look first\ngit status; git log', 2],
    ['git log | head', 2],
    ['git switch main || git switch master', 2],
  ]
  it.each(git)('git %j is %i', (code, lines) => expect(countLines(code, 'git')).toBe(lines))

  it('is quick on a huge paste of any shape', () => {
    const shapes = ['x', ';', '{', '"', "'", '#', '/', '/*', 'if x: ', '(', '\\', '"\n', '"""', 'a;', '{a', '\n', '&&']
    const start = performance.now()
    for (const shape of shapes) for (const lang of ['python', 'java', 'git'] as const) countLines(shape.repeat(Math.ceil(100_000 / shape.length)), lang)
    expect(performance.now() - start).toBeLessThan(6000)
  })
})

const run = (lines: number, work: number, by = 'python 3.14'): Run => ({ by, lines, work })
const lit = (p: Player, building: string, r: Run, now = NIGHT) => win(p, { building, light: 'beacon' }, r, at(now)).player

describe('the summary another laptop sees', () => {
  it('says which lights are on and nothing private', () => {
    let p = newPlayer('p0', 'Mia', { cloak: 'cloak-plain', colour: 'plum' }, at(NIGHT))
    p = typeDraft(p, { building: '65-loops', light: 0 }, { code: 'secret_draft = 1' }, at(NIGHT))
    p = lit(win(p, { building: '65-strings', light: 1 }, null, at(NIGHT)).player, '65-loops', run(5, 40))
    p = win(p, { building: '65-loops', light: 'copper' }, null, at(NIGHT + 86_400_000 * 2)).player
    const s = summaryOf(p)
    expect(s).toEqual({
      id: 'p0', name: 'Mia', look: { cloak: 'cloak-plain', colour: 'plum' }, lit: { '65-strings': 2, '65-loops': 31 },
      best: { '65-loops': [{ version: 'beacon', by: 'python 3.14', lines: 5, work: 40 }] }, gates: [], moths: 0, at: NIGHT,
    })
    expect(JSON.stringify(s)).not.toContain('secret')
    expect([isLitIn(s, '65-strings', 1), isLitIn(s, '65-strings', 0), isLitIn(s, '65-loops', 'copper'), isLitIn(s, '65-loops', 'gold')]).toEqual([true, false, true, false])
  })

  it('stays the same through the wire, and small', () => {
    const rng = rngFrom(21)
    let p = newPlayer('p0', 'Mia', {}, at(NIGHT))
    for (let i = 0; i < 3000; i++) p = randomPlay(rng, p, at(NIGHT + i * 600_000))
    const s = summaryOf(p)
    const wire = JSON.stringify(s)
    expect(readSummary(JSON.parse(wire))).toEqual(s)
    expect(wire.length).toBeLessThan(20_000)
  })

  it('is cleaned when it comes from outside', () => {
    for (const wrong of [null, 5, 'x', [], {}, { id: 'a' }, { id: 5, name: 'x' }, { id: '__proto__', name: 'x' }]) expect(readSummary(wrong)).toBeNull()
    const s = readSummary(JSON.parse(`{"id":"q","name":"  A\\u202e\\n${'b'.repeat(500)}","look":{"cloak":7,"__proto__":"x","pet":"cat"},"lit":{"a":127,"b":128,"c":-1,"d":1.5,"e":"1"},
      "best":{"a":[{"version":"beacon","by":"python","lines":-3,"work":7},null,{"by":"x"}],"b":5},"gates":["saltwick/0",7,null],"moths":"many","at":1e99}`))
    expect(s).toEqual({
      id: 'q', name: 'A ' + 'b'.repeat(14), look: { pet: 'cat' }, lit: { a: 127 },
      best: { a: [{ version: 'beacon', by: 'python', lines: null, work: 7 }] }, gates: ['saltwick/0'], moths: 0, at: 0,
    })
  })

  it('is remembered for when the other laptop is not there', () => {
    const sister = summaryOf(lit(newPlayer('s1', 'Noor', {}, at(NIGHT)), '65-loops', run(4, 30)))
    let save = addPlayer(EMPTY_SAVE, newPlayer('p0', 'Mia', {}, at(NIGHT)))
    save = meet(save, sister, at(NIGHT))
    expect(meet(save, sister, at(NIGHT + 5))).toBe(save)
    expect(peopleMet(save)).toEqual([sister])
    const later = { ...sister, moths: 3 }
    expect(peopleMet(merge(save, meet(save, later, at(NIGHT + 9))))).toEqual([later])
    // Once her save is brought over she is a player here, and not a stranger any more.
    expect(peopleMet(addPlayer(save, newPlayer('s1', 'Noor', {}, at(NIGHT))))).toEqual([])
  })
})

describe('side by side', () => {
  const base = (id: string) => newPlayer(id, id, {}, at(NIGHT))
  it('compares only what can be compared', () => {
    let mine = lit(base('me'), '65-loops', run(5, 40))
    mine = lit(mine, '65-maps', run(9, 10))
    mine = lit(mine, '65-text', run(3, 3))
    let theirs = lit(base('you'), '65-loops', run(4, 40))
    theirs = lit(theirs, '65-maps', run(9, 12, 'python 3.15'))
    theirs = lit(theirs, '65-grids', run(1, 1))
    const c = compare(summaryOf(mine), summaryOf(theirs))
    expect(c.buildings).toEqual([
      { building: '65-loops', lines: { mine: 5, theirs: 4, ahead: 'theirs' }, work: { mine: 40, theirs: 40, ahead: 'even' } },
      // Two runtimes count work differently. Lines are lines everywhere.
      { building: '65-maps', lines: { mine: 9, theirs: 9, ahead: 'even' }, work: null },
    ])
    expect(c.beacons).toEqual({ mine: 3, theirs: 3, ahead: 'even' })
    expect(c.golds.ahead).toBe('even')
  })

  it('says the same thing from both sides', () => {
    const rng = rngFrom(22)
    const flip = { mine: 'theirs', theirs: 'mine', even: 'even' } as const
    for (let i = 0; i < 40; i++) {
      const [a, b] = ['a', 'b'].map(id => {
        let p = base(id)
        for (let k = 0; k < 120; k++) p = randomPlay(rng, p, at(NIGHT + k * 3_600_000))
        return summaryOf(p)
      }) as [ReturnType<typeof summaryOf>, ReturnType<typeof summaryOf>]
      const [ab, ba] = [compare(a, b), compare(b, a)]
      expect(ab.beacons.ahead).toBe(flip[ba.beacons.ahead])
      expect(ab.buildings).toHaveLength(ba.buildings.length)
      for (const row of ab.buildings) {
        const other = ba.buildings.find(r => r.building === row.building)!
        expect(row.lines && flip[row.lines.ahead]).toBe(other.lines && other.lines.ahead)
        expect(row.work && flip[row.work.ahead]).toBe(other.work && other.work.ahead)
      }
    }
  })

  it('knows both records when two runtimes counted', () => {
    const p = lit(lit(base('me'), '65-loops', run(5, 40)), '65-loops', run(6, 30, 'python 3.15'))
    expect(recordsOf(p, '65-loops')).toHaveLength(2)
    expect(recordsOf(p, 'nowhere')).toEqual([])
  })
})
