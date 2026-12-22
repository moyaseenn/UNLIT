/**
 * "From ten on" means that ten counts too.
 *
 * This is the example to copy when you write a new idea, so every part is
 * explained here once. The other one with comments is hand-back.ts.
 */
import type { Idea } from '../types'
import { swap } from './swap'

const fare = `def fare(age):
    if age >= 10:
        return 3
    return 0`

const price = `def price(rolls):
    if rolls >= 6:
        return rolls * 2
    return rolls * 3`

const goes = `def goes(people):
    return people <= 5`

export const atLeast: Idea = {
  id: '65.bool.compare',
  wants: 'I want to stand at the ferry and say who pays.',

  job: {
    wish: 'Under ten ride free. From ten on it is 3 coins.',
    right: fare,
    // Everything somebody could think, the likeliest first. The first one is what this idea is about.
    // Let one or two show only on an odd run, or any three runs clear him and nobody has to think.
    slips: [
      { code: swap(fare, '>=', '>'), slip: 'leaves out the one who is exactly ten', likely: 5, shows: 'fare(10)' },
      { code: swap(fare, '>=', '<'), slip: 'has it the wrong way round', likely: 1.5, shows: 'fare(3)' },
      { code: swap(fare, '>=', '=='), slip: 'thinks only the ten year olds pay', likely: 1.2, shows: 'fare(11)' },
      { code: swap(fare, '>=', '<='), slip: 'lets everybody up to ten pay', likely: 1, shows: 'fare(3)' },
      { code: swap(fare, '>= 10', '>= 9'), slip: 'starts one year too early', likely: 0.7, shows: 'fare(9)' },
      { code: swap(fare, 'return 0', 'return 3'), slip: 'lets everybody pay', likely: 0.6, shows: 'fare(3)' },
    ],
    // The wall judges with these: small, big, and the ones right at the edge.
    runs: ['fare(10)', 'fare(3)', 'fare(9)', 'fare(11)', 'fare(0)', 'fare(14)', 'fare(7)', 'fare(40)', 'fare(12)', 'fare(5)'],
    // He starts a sentence, the player ends it. Think of short ends.
    rule: { says: 'So the one who is exactly ten', yes: 'pay, 3 coins, 3, count, like older, like other', no: 'free, nothing, 0, ride free' },
    why: { says: 'My `age > 10` says no to ten, because ten is', yes: '{same}, 10, just 10, exactly 10', no: '{more}, more, older, over, higher' },
  },

  // The same idea in other clothes. He does them alone, so only the one slip matters.
  fresh: [
    {
      wish: 'A roll costs 3. From six rolls on, each one costs 2.',
      right: price,
      slips: [{ code: swap(price, '>=', '>'), slip: 'leaves out the one who buys exactly six', likely: 1, shows: 'price(6)' }],
      runs: ['price(6)', 'price(5)', 'price(7)', 'price(1)', 'price(10)', 'price(0)'],
      rule: { says: 'Somebody who buys exactly six rolls', yes: 'pay 2, 2 each, 2 every, 2 for every, for 2, only 2, cheap, cheaper, lower, less, 12, discount', no: 'pay 3, 3 each, 3 every, for 3, full price, normal price, 18, expensive, more' },
      why: { says: '`rolls > 6` says no to six, because six is', yes: '{same}, 6, just 6, exactly 6', no: '{more}, more, over, higher' },
    },
    {
      wish: 'The lift goes up with five people at most.',
      right: goes,
      slips: [{ code: swap(goes, '<=', '<'), slip: 'leaves the fifth one out', likely: 1, shows: 'goes(5)' }],
      runs: ['goes(5)', 'goes(4)', 'goes(6)', 'goes(1)', 'goes(9)', 'goes(0)'],
      rule: { says: 'When exactly five people get in, the lift', yes: 'go, up, move, carry, work, run, fine, ok, start, true', no: 'stay, stop, down, stand, wait, too heavy, too full, false' },
      why: { says: '`people < 5` says no to five, because five is', yes: '{same}, 5, just 5, exactly 5', no: '{less}, less, lower, below' },
    },
  ],

  // The two things a good explanation says. First what is so, then why his program gets it wrong.
  rule: {
    asks: 'What happens to the one who is exactly ten?',
    about: 'right',
    right: 'pay, 3 coins, it be 3, cost, charge, count, {in}, buy ticket, need ticket, same price, not free',
    mine: 'free, for nothing, no coins, get in, get through, 0 coins, {out}, only OTHERS',
  },
  why: {
    asks: 'I wrote `age > 10`. Why does that go wrong?',
    about: 'mine',
    right: '{in}',
    mine: '{out}, get through, say no, be false, not true for, only OTHERS, start at 11, begin at 11, from 11, 11 and more',
    // A fact holds in every program. Not being so is a fact as well: ten is never more than ten.
    always: 'same as 10, same number, 10 be 10, be the same, exactly 10 not',
    never: '{more} 10, {more} itself',
    // True, but not enough yet. His question gets the rest.
    half: [{ says: 'use more than, use >, because of the 10, more than sign', asks: 'And is ten more than ten?' }],
  },

  who: '10, 10 year old, 10 itself, number itself, exactly 10, tenth birthday',
  others: '{more} 10, 11, 12, 13, 14, 15, 16, 20, 11 year old, 12 year old, older, bigger number, higher number, everything above, under 10, {less} 10, 9, 8, 7, 5, 3 year old, younger, little one',
  ways: { right: '>=, from 10 on, at least 10, or same, from 10 up', mine: '>, your sign, your check, your code, you write, you use, sign' },
  fix: 'use >=, write >=, same sign after, same sign, use =, change to, add =, make >=',
  got: 'Ten counts. I would have sent her home.',
}
