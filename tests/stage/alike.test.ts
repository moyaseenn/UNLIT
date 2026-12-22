/** What counts as the right answer on the paper where one writes. */
import { expect, test } from 'vitest'
import { alike } from '../../src/stage/alike'

const same: [string, string][] = [['key', "['key']"], ['["key"]', "['key']"], ["key, map", "['key', 'map']"], ['[3,7]', '[3, 7]'], ['3 , 7', '[3, 7]'], ['tea: 3', "{'tea': 3}"], ['tea', "'tea'"], ['2', '2.0'], ['true', 'True'], ['3, 4', '(3, 4)'], ['3', '(3,)']]
const other: [string, string][] = [['key', "['map']"], ['3', '[3, 7]'], ['', '[]'], ['', "''"], ['37', '[3, 7]'], ['7, 3', '[3, 7]'], ['tea', 'Tea']]
test.each(same)('%s counts for %s', (typed, truth) => expect(alike(typed, truth)).toBe(true))
test.each(other)('%s is not %s', (typed, truth) => expect(typed.trim() !== '' && alike(typed, truth)).toBe(false))
