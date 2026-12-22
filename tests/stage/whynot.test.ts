/** Why it isn't what somebody guessed: only said when it really leads to what they typed. */
import { expect, test } from 'vitest'
import { whyNot, work, type Line } from '../../src/stage/whynot'

const line = (code: string, truth: string, held: Record<string, string> = {}, was?: string): Line => ({ code, truth, up: /print/.test(code), held: new Map(Object.entries(held)), ...(was !== undefined && { was }) })
const cases: [string, Line, RegExp][] = [
  ['cat', line('print(cat)', 'Pickles', { cat: "'Pickles'" }), /only the name/],
  ['Pickles', line('print("cat")', 'cat', { cat: "'Pickles'" }), /with quotes/],
  ['4 * 2', line('hook = 4 * 2', '8'), /work that out first/],
  ['8', line('hook = 1 - 3', '-2', { hook: '8' }, '8'), /in there before/],
  ['8', line('print(word + word)', '44', { word: "'4'" }), /Both are writing/],
  ['44', line('print(number + number)', '8', { number: '4' }), /Both are numbers/],
  ['cups cups', line('print("cups", cups)', 'cups 4', { cups: '4' }), /only the name/],
  ['cups 44', line('print("cups", cups + cups)', 'cups 8', { cups: '4' }), /Both are numbers/],
  ['cups 4', line('print("cups", cups * 2)', 'cups 8', { cups: '4' }), /^$/],
  ['4', line('print("cups", cups)', 'cups 4', { cups: '4' }), /one part of it/],
  ['3', line('weeks = days // 7', '2', { days: '17' }), /left over/],
  ['2', line('extra = days % 7', '3', { days: '17' }), /how many times/],
  ['3', line('print(coins - lost / 2)', '8.0', { coins: '10', lost: '4' }), /go first/],
  ['True', line('print(pet == "cat")', 'False', { pet: "'Cat'" }), /big letter and a small one/],
  ['pet == "cat"', line('print(pet == "cat")', 'False', { pet: "'Cat'" }), /That is the question/],
  ['no', line('print(a == 1 or a == 2)', 'True', { a: '2' }), /`or`/],
  ['yes', line('print(a == 1 and a == 2)', 'False', { a: '2' }), /`and`/],
  ['A', line('print(word[2])', 'P', { word: "'CAP'" }), /from 0/],
  ['nut', line('bag.append(thing)', "['key', 'nut']", { thing: "'nut'" }, "['key']"), /stays in there/],
  ['12', line('print(page + "1")', '121', { page: "'12'" }), /what is in `page`/],
  ['banana', line('print(cat)', 'Pickles', { cat: "'Pickles'" }), /^$/],
  ['hook', line('hook = 1 - 3', '-2', { hook: '8' }, '8'), /is the name/],
  ['9', line('lunch = lunch + 9', '7', { lunch: '-2' }, '-2'), /^The whole sum is `-2 \+ 9`, because `lunch` is `-2`\.$/],
  ['4', line('hook = 4 * 2', '8'), /^The whole sum is `4 \* 2`\.$/],
  ['1', line('print(page + "1")', '121', { page: "'12'" }), /both together, `"12"` and `"1"`/],
  ['pet', line('print(pet == "cat")', 'False', { pet: "'Cat'" }), /one part of the question/],
  ['bugs', line('print(len(bugs))', '3', { bugs: "['ANT', 'BEE', 'FLY']" }), /only a name in this line/],
  ['2', line('print(len(bugs))', '3', { bugs: "['ANT', 'BEE', 'FLY']" }), /^There are 3\. The last one is number 2/],
  ['0', line('print(len(bugs))', '1', { bugs: "['ANT']" }), /^There is 1\./],
  ['FLY', line('print(len(bugs))', '3', { bugs: "['ANT', 'BEE', 'FLY']" }), /only says how many/],
  ["['ANT', 'BEE', 'FLY']", line('print(len(bugs))', '3', { bugs: "['ANT', 'BEE', 'FLY']" }), /what is in `bugs`/],
]
test.each(cases)('%s, for %o', (typed, l, says) => { const said = whyNot(typed, l) ?? ''; expect(said).toMatch(says); expect(said.split(' ').length).toBeLessThanOrEqual(16) })
test('sums, the right way and from left to right', () => {
  expect(work('10 - 4 / 2', new Map())).toBe(8); expect(work('10 - 4 / 2', new Map(), true)).toBe(3); expect(work('(10 - 4) / 2', new Map())).toBe(3)
  expect(work('a + "b"', new Map([['a', "'x'"]]))).toBe('xb'); expect(work('a + 1', new Map([['a', "'x'"]]))).toBe(undefined); expect(work('len(a)', new Map([['a', "'x'"]]))).toBe(undefined)
})
