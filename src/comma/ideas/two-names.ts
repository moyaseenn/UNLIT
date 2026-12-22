/** `evening = morning` gives one list a second name. It copies nothing. */
import type { Idea } from '../types'
import { swap } from './swap'

const seats = `evening = morning[:]
if gone in evening:
    evening.remove(gone)
print(morning)
print(evening)`

const shopping = `hers = mine[:]
hers.append("salt")
print(mine)
print(hers)`

const scores = `old = scores[:]
scores[0] = 0
print(old)
print(scores)`

export const twoNames: Idea = {
  id: '65.mem.shared',
  wants: 'I want one list for the morning and one for the evening.',

  job: {
    wish: 'The evening list is the morning one without `gone`. Morning stays.',
    right: seats,
    slips: [
      { code: swap(seats, 'morning[:]', 'morning'), slip: 'gives the same list a second name', likely: 5, shows: 'morning = [4, 7, 9]; gone = 7' },
      { code: swap(seats, 'if gone in evening:\n    evening', 'evening'), slip: 'takes off a seat that is not on the list', likely: 1.2, shows: 'morning = [1, 2]; gone = 5' },
      { code: swap(seats, '    evening.remove', '    morning.remove'), slip: 'takes the seat off the morning list', likely: 1, shows: 'morning = [4, 7, 9]; gone = 7' },
      { code: swap(seats, 'morning[:]', '[morning]'), slip: 'puts a list inside a list', likely: 0.7, shows: 'morning = [4, 7, 9]; gone = 7' },
      { code: swap(seats, 'morning[:]', 'morning[1:]'), slip: 'forgets the first seat', likely: 0.5, shows: 'morning = [4, 7, 9]; gone = 7' },
      { code: swap(seats, 'morning[:]', 'morning[:3]'), slip: 'only copies three seats', likely: 0.4, shows: 'morning = [2, 5, 6, 8]; gone = 5' },
    ],
    runs: ['morning = [4, 7, 9]; gone = 7', 'morning = [1, 2]; gone = 5', 'morning = [2, 5, 6, 8]; gone = 5', 'morning = [3]; gone = 3', 'morning = [6, 1]; gone = 6', 'morning = [8, 3, 4]; gone = 4', 'morning = [5, 2, 7]; gone = 5', 'morning = [9, 1, 2]; gone = 1', 'morning = [2, 3]; gone = 3', 'morning = [7, 5, 1]; gone = 7'],
    rule: { says: 'When I take 7 off `evening`, the list `morning`', yes: '{gone}, change, too, no 7, without 7, miss, same as evening', no: '{stays}, {kept}, have 7, have it, have all, 4 7 9, nothing' },
    why: { says: '`evening = morning` gives me', yes: '{one}, {names}, no copy', no: '{copy}, two, 2' },
  },

  fresh: [
    {
      wish: 'Copy my shopping list for her and add salt to hers.',
      right: shopping,
      slips: [{ code: swap(shopping, 'mine[:]', 'mine'), slip: 'gives the same list a second name', likely: 1, shows: 'mine = ["tea", "rice"]' }],
      runs: ['mine = ["tea", "rice"]', 'mine = ["soap"]', 'mine = []', 'mine = ["oil", "tea", "jam"]'],
      rule: { says: 'When I put salt on `hers`, then `mine`', yes: 'have salt, have it, get it, get salt, change, too, longer', no: '{stays}, {kept}, no salt, without salt, not change, nothing, shorter' },
      why: { says: 'That is because `hers` and `mine` are', yes: '{one}, {names}, one, same', no: '{copy}, two, 2, different, separate' },
    },
    {
      wish: 'Keep the old scores. Then set the first one to 0.',
      right: scores,
      slips: [{ code: swap(scores, 'scores[:]', 'scores'), slip: 'gives the same list a second name', likely: 1, shows: 'scores = [5, 8]' }],
      runs: ['scores = [5, 8]', 'scores = [3]', 'scores = [9, 9, 1]', 'scores = [0, 4]'],
      rule: { says: 'I set the first score to 0. In `old` the first one', yes: '0, change, too, also, gone, lose', no: '{stays}, {kept}, 5, old one, not change, what it be' },
      why: { says: '`old = scores` did not', yes: '{copy}, two, 2, save, keep', no: '{one}, {names}, share' },
    },
  ],

  rule: {
    asks: 'I only took 7 off `evening`. What happened to `morning`?',
    about: 'mine',
    right: '{stays}, still have, keep, nothing happen, same as before, how it be, 4 7 9, untouched, okay, fine',
    mine: '{gone}, change, no 7, without 7, miss, 4 9, 4 and 9, take 7 off, take it off, take off, change one change other, do to one see other, same now, no longer, short, shorter, wrong too',
  },
  why: {
    asks: 'Why? I wrote `evening = morning`, so now I have two.',
    about: 'mine',
    right: '{copy}, have two, two of them',
    mine: '{one}, {names}, no two',
    half: [{ says: 'connect, link, together, because of =, write = , same number', asks: 'So how many lists are there?' }],
  },

  who: 'morning, both, both of them, other one, it',
  others: 'evening',
  ways: { right: 'morning copy, with a copy', mine: '=, equal sign, you write' },
  fix: 'make a copy, use copy, need a copy, make new list, make a new, write copy, copy it first, must copy, use slice',
  got: 'One list, two names. I thought a name was a list.',
}
