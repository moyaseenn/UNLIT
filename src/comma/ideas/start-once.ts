/** A total starts at 0 once, before the loop. Inside the loop it starts again at every crate. */
import type { Idea } from '../types'
import { swap } from './swap'

const total = `total = 0
for crate in crates:
    total = total + crate
print(total)`

const word = `word = ""
for flag in flags:
    word = word + flag
print(word)`

const gulls = `gulls = 0
for bird in sky:
    if bird == "gull":
        gulls = gulls + 1
print(gulls)`

const inside = (code: string): string => code.replace(/^(.*)\n(for .*)\n/, '$2\n    $1\n')

export const startOnce: Idea = {
  id: '65.loop.total',
  wants: 'I want to tell the crane how heavy the hook is.',

  job: {
    wish: 'Add up every crate on the hook. An empty hook weighs 0.',
    right: total,
    slips: [
      { code: inside(total), slip: 'sets the total back to 0 at every crate', likely: 5, shows: 'crates = [3, 7, 2]' },
      { code: swap(total, 'total = total + crate', 'total = crate'), slip: 'only keeps the last crate', likely: 1.5, shows: 'crates = [3, 7, 2]' },
      { code: swap(total, '\nprint', '\n    print'), slip: 'says a number after every crate', likely: 1.3, shows: 'crates = [3, 7, 2]' },
      { code: swap(total, '+ crate', '+ 1'), slip: 'counts the crates', likely: 1, shows: 'crates = [3, 7, 2]' },
      { code: swap(swap(total, '= 0', '= crates[0]'), 'in crates:', 'in crates[1:]'), slip: 'needs a first crate to start with', likely: 0.9, shows: 'crates = []' },
      { code: swap(total, '= 0', '= crates[0]'), slip: 'counts the first crate twice', likely: 0.6, shows: 'crates = [3, 7, 2]' },
      { code: swap(total, 'in crates:', 'in crates[:5]:'), slip: 'stops after five crates', likely: 0.4, shows: 'crates = [1, 2, 1, 2, 1, 2]' },
    ],
    runs: ['crates = [3, 7, 2]', 'crates = []', 'crates = [5]', 'crates = [1, 2, 1, 2, 1, 2]', 'crates = [4, 4]', 'crates = [9, 1, 5]', 'crates = [8, 2]', 'crates = [6, 3, 3]', 'crates = [2, 9, 4, 1]', 'crates = [7, 7, 1]'],
    rule: { says: 'I write `total = 0`', yes: '{before}, {once}, on top, over the loop, over the for', no: '{always}, inside, in the loop, in the for, under the for, below the for, after the for' },
    why: { says: 'With `total = 0` inside the loop, every new crate', yes: '{reset}, {gone}', no: '{kept}, add, add to, add up, get bigger, count' },
  },

  fresh: [
    {
      wish: 'Put the flags together. They spell a word.',
      right: word,
      slips: [{ code: inside(word), slip: 'empties the word at every flag', likely: 1, shows: 'flags = ["S", "O", "S"]' }],
      runs: ['flags = ["S", "O", "S"]', 'flags = ["A", "H", "O", "Y"]', 'flags = ["X"]', 'flags = []'],
      rule: { says: '`word = ""` has to stand', yes: '{before}, {once}, on top, over the loop, over the for', no: '{always}, inside, in the loop, in the for, under the for, below the for, after the for' },
      why: { says: 'If I empty `word` for every flag, the letters I had', yes: '{gone}', no: '{kept}, safe, there, grow, add up' },
    },
    {
      wish: 'Count the gulls in the sky.',
      right: gulls,
      slips: [{ code: inside(gulls), slip: 'sets the count back to 0 at every bird', likely: 1, shows: 'sky = ["gull", "gull", "tern"]' }],
      runs: ['sky = ["gull", "gull", "tern"]', 'sky = ["tern", "gull"]', 'sky = []', 'sky = ["gull", "tern", "gull", "gull"]'],
      rule: { says: 'I put `gulls = 0`', yes: '{before}, {once}, on top, over the loop, over the for', no: '{always}, inside, in the loop, in the for, under the for, below the for, after the for' },
      why: { says: 'When `gulls = 0` is in the loop, my count', yes: '{reset}, {gone}, be 0, 0', no: '{kept}, {up}, right, correct, add up, work' },
    },
  ],

  rule: {
    asks: 'When do I set `total` to 0?',
    about: 'right',
    right: 'before the loop, before the for, before you start, before the first, before you pick, before any, before all, before everything, {once}, first, only first time, start, beginning, begin, above the loop, above the for, over the loop, over the for, on top, outside, out of the loop',
    mine: '{always}, inside, in the loop, in the for, under the for, after the for, in between, before you add, after the loop, end',
  },
  why: {
    asks: 'Why do I only know the last crate at the end?',
    about: 'mine',
    right: '{kept}, add up, once, first time only, count all, all of them',
    mine: '{reset}, {always}, {gone}',
    // "You forget the others" only says what he has asked.
    half: [{ says: 'in the loop, inside, forget the other, forget the first, last one be leave, only last', asks: 'And what does that do at every new crate?' }],
  },

  who: 'total, start value, 0, it',
  others: 'print, last line, output',
  ways: { right: 'before the loop, outside, only once', mine: 'in the loop, inside, in between' },
  fix: 'move the line, move it, line up, first line, on line 1, switch the line, swap the line, delete the line, delete the second, take it out, put it out',
  got: 'One zero at the start. Then I just keep adding.',
}
