/** `range(1, 5)` stops before the 5. */
import type { Idea } from '../types'
import { swap } from './swap'

const lamps = `for lamp in range(1, last + 1):
    print(lamp)`

const hours = `for hour in range(start, end + 1):
    print(hour)`

const steps = `total = 0
for step in range(1, n + 1):
    total = total + step
print(total)`

export const stopsBefore: Idea = {
  id: '65.loop.range',
  wants: 'I want to light every lamp on the pier.',

  job: {
    wish: 'Light the lamps from 1 up to `last`. The last one too.',
    right: lamps,
    slips: [
      { code: swap(lamps, 'last + 1', 'last'), slip: 'leaves out the last lamp', likely: 5, shows: 'last = 5' },
      { code: swap(lamps, '1, last + 1', 'last'), slip: 'starts at 0 and leaves out the last', likely: 1.4, shows: 'last = 5' },
      { code: swap(lamps, '1, last + 1', 'last + 1'), slip: 'lights a lamp 0', likely: 1, shows: 'last = 5' },
      { code: `${swap(lamps, 'last + 1', 'last')}\nprint(last)`, slip: 'lights the last one on its own, even if there is none', likely: 0.8, shows: 'last = 0' },
      { code: swap(lamps, 'last + 1', 'last + 2'), slip: 'goes one too far', likely: 0.7, shows: 'last = 5' },
      { code: swap(lamps, 'last + 1', '6'), slip: 'always lights five', likely: 0.5, shows: 'last = 3' },
      { code: swap(swap(lamps, 'last + 1', '11'), '    print(lamp)', '    if lamp <= last:\n        print(lamp)'), slip: 'thinks there are never more than ten', likely: 0.3, shows: 'last = 12' },
    ],
    runs: ['last = 5', 'last = 0', 'last = 12', 'last = 1', 'last = 3', 'last = 8', 'last = 2', 'last = 6', 'last = 4', 'last = 7'],
    rule: { says: 'With `range(1, 5)`, lamp 5', yes: 'dark, off, {out}, black, unlit, nothing', no: 'light, on, burn, shine, bright, go on, {in}' },
    why: { says: 'That is because `range` stops', yes: 'before, 1 early, one early, too early, early, at 4, one short, short', no: 'after, at 5, with, on the last, on 5, behind, late' },
  },

  fresh: [
    {
      wish: 'Ring every hour from `start` to `end`. The last one too.',
      right: hours,
      slips: [{ code: swap(hours, 'end + 1', 'end'), slip: 'leaves out the last hour', likely: 1, shows: 'start = 8; end = 11' }],
      runs: ['start = 8; end = 11', 'start = 1; end = 1', 'start = 6; end = 9', 'start = 3; end = 4'],
      rule: { says: '`range(8, 11)` rings 8, 9 and 10, but the 11', yes: '{out}, quiet, silent, never come, gone, nothing, not come', no: 'ring, {in}, come, there, loud, last one' },
      why: { says: 'The second number in `range` is', yes: '{out}, stop before, before, where it stop, stop, end, too far, excluded, one more', no: '{in}, last one it do, last one, last hour, do too, with' },
    },
    {
      wish: 'Add up the steps from 1 to `n`. Step `n` too.',
      right: steps,
      slips: [{ code: swap(steps, 'n + 1', 'n'), slip: 'leaves out the last step', likely: 1, shows: 'n = 4' }],
      runs: ['n = 4', 'n = 1', 'n = 6', 'n = 0', 'n = 3'],
      rule: { says: 'If I add up `range(1, 4)`, the 4', yes: '{out}, gone, not there, too much', no: '{in}, add, there, in the sum, too' },
      why: { says: '`range(1, 4)` ends', yes: 'before, at 3, one early, early, short, with 3, on 3', no: 'after, with 4, at 4, on 4, too late, behind' },
    },
  ],

  rule: {
    asks: 'Which lamp stays dark when I write `range(1, 5)`?',
    about: 'mine',
    which: true,
    right: 'light, on, burn, shine, {in}, all lit, every lamp, none, nothing',
    mine: 'dark, off, out, black, unlit, {out}, only go to 4, only to 4, 1 to 4, 1 2 3 4, 1 , 2 , 3 , 4, end at 4, stop at 4, never get to 5, only get 4, only 4',
  },
  why: {
    asks: 'Why? I wrote the 5.',
    about: 'mine',
    right: '',
    mine: '',
    always: 'stop before, end before, stop one early, stop early, one early, too early, one before, before the end, before the last, before it do, without 5, not with it, stop when, stop as soon, end at 4, stop at 4, leave out the last, leave out the end, {out}, exclude, where it stop',
    never: '{in}, do the last, do 5, reach 5, up to and include, start after, stop after, in it, part of it, count last, count end, do that one, with it',
    half: [{ says: 'how range count, how range work, second number, because of range', asks: 'What does range do when it gets to the 5?' }],
  },

  who: 'last, last one, last lamp, last number, 5, lamp 5, number 5, fifth, fifth lamp, end, end number, final, final one, second number, one at the end, stop',
  others: 'first, first one, first lamp, lamp 1, lamp 6, 6, 1, first number, 0, lamp 0, second lamp, middle',
  ways: { right: 'with 6, range 6, one more', mine: 'range, you write' },
  fix: 'write range, add one, add 1, use last, + 1, write 6, put 6, put a 6, say 6, make it 6, one more, use 6',
  got: 'It stops before the number I give it.',
}
