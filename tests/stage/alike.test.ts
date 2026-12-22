/** What counts as the right answer on the paper where one writes, and what Glim says about it. */
import { expect, test } from 'vitest'
import { alike, read } from '../../src/stage/alike'

const same: [string, string][] = [['key', "['key']"], ['["key"]', "['key']"], ["key, map", "['key', 'map']"], ['[3,7]', '[3, 7]'], ['3 , 7', '[3, 7]'], ['tea: 3', "{'tea': 3}"], ['tea', "'tea'"], ['2', '2.0'], ['true', 'True'], ['3, 4', '(3, 4)'], ['3', '(3,)'], ['tea', "'Tea'"], ['yes', 'True'], ['three', '3'], ['minus 2', '-2'], ['1,000', '1000'], ['str', "<class 'str'>"]]
const other: [string, string][] = [['key', "['map']"], ['3', '[3, 7]'], ['', '[]'], ['', "''"], ['37', '[3, 7]'], ['7, 3', '[3, 7]'], ['2', '-2'], ['no', 'True'], ['4', '44'], ['3.10', '3.1'], ['1 2', '12'], ['08', '8']]
test.each(same)('%s counts for %s', (typed, truth) => expect(alike(typed, truth)).toBe(true))
test.each(other)('%s is not %s', (typed, truth) => expect(alike(typed, truth)).toBe(false))

const looks: [string, string, boolean, string][] = [
  ['key', "['key']", false, 'row'], ['[key]', "['key']", false, 'inside'], ['3, 7', '(3, 7)', false, 'round'], ['4', '4.0', true, 'point'], ['true', 'True', true, 'big'], ['no', 'False', true, 'yes'],
  ['"SOUP"', 'SOUP', true, 'quotes stay'], ['cups, 4', 'cups 4', true, 'comma stays'], ['cups4', 'cups 4', true, 'gap'], ['cups four', 'cups 4', true, 'number'], ['soup', 'SOUP', true, 'letters'], ['12', "'12'", false, 'digits quoted'], ['"12"', '12', false, 'unquoted'], ['nothing', 'None', false, 'none'],
]
test.each(looks)('%s for %s', (typed, truth, up, look) => {
  const r = read(typed, truth, { up })
  expect(r && r !== 'same' && r.look).toBe(look)
  // one friendly line, never a mistake, never a mouthful
  expect(r && r !== 'same' ? r.says : '').toMatch(/^Yes\. (?:\S+ ){2,16}\S+[.`]$/)
})
test('the name in front of its value counts', () => { expect(read('hook = 8', '8', { name: 'hook' })).toBe('same'); expect(read('hook = 7', '8', { name: 'hook' })).toBe(null) })
test('where big letters or spaces are what it is about, they have to be right', () => { expect(read('silk', "'SILK'", { exact: true })).toBe(null); expect(read('SILK', "'SILK'", { exact: true })).not.toBe(null); expect(read('" silk "', "'silk'", { exact: true })).toBe(null) })
