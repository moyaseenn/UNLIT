/** Something in a while loop has to change, or it never ends. */
import type { Idea } from '../types'
import { swap } from './swap'

const strokes = `strokes = 0
while far > 0:
    far = far - 2
    strokes = strokes + 1
print(strokes)`

const tub = `water = 0
buckets = 0
while water < size:
    water = water + 3
    buckets = buckets + 1
print(buckets)`

const countdown = `while n > 0:
    print(n)
    n = n - 1
print("Go")`

export const mustChange: Idea = {
  id: '65.while.ends',
  wants: 'I want to row home and know when I am there.',

  job: {
    wish: 'How many strokes until I am home? Each one brings me 2 closer.',
    right: strokes,
    slips: [
      { code: swap(strokes, '    far = far - 2\n', ''), slip: 'never gets any closer', likely: 5, shows: 'far = 6' },
      { code: swap(strokes, '> 0', '>= 0'), slip: 'rows one more when he is there', likely: 1.4, shows: 'far = 6' },
      { code: swap(strokes, 'while', 'if'), slip: 'rows only once', likely: 1.2, shows: 'far = 6' },
      { code: swap(strokes, '- 2', '- 1'), slip: 'comes 1 closer at a time', likely: 0.9, shows: 'far = 6' },
      { code: swap(strokes, '> 0', '!= 0'), slip: 'only stops at exactly 0', likely: 0.8, shows: 'far = 5' },
      { code: `strokes = 1\nfar = far - 2\n${strokes.split('\n').slice(1).join('\n')}`, slip: 'rows once before he looks', likely: 0.6, shows: 'far = 0' },
    ],
    runs: ['far = 6', 'far = 5', 'far = 0', 'far = 10', 'far = 8', 'far = 4', 'far = 7', 'far = 12', 'far = 2', 'far = 14'],
    rule: { says: 'After every stroke, `far` has to', yes: '{down}, change, 2 less, one less, shrink', no: '{stays}, {up}, {kept}' },
    why: { says: 'If `far` never changes, then `far > 0` is', yes: 'true, yes, right', no: 'false, no, wrong, over, done' },
  },

  fresh: [
    {
      wish: 'Fill the tub up to `size`. Each bucket brings 3. How many buckets?',
      right: tub,
      slips: [{ code: swap(tub, '    water = water + 3\n', ''), slip: 'pours and never has more water', likely: 1, shows: 'size = 9' }],
      runs: ['size = 9', 'size = 0', 'size = 7', 'size = 3', 'size = 14'],
      rule: { says: 'Every time I pour in a bucket, `water` has to', yes: '{up}, more, change, 3 more, rise', no: '{down}, {stays}, {kept}, 0' },
      why: { says: 'If `water` stays 0, then `water < size` is', yes: 'true, yes, right', no: 'false, no, wrong, over, done' },
    },
    {
      wish: 'Count down from `n` to 1. Then say Go.',
      right: countdown,
      slips: [{ code: swap(countdown, '    n = n - 1\n', ''), slip: 'says the same number for ever', likely: 1, shows: 'n = 3' }],
      runs: ['n = 3', 'n = 1', 'n = 0', 'n = 5'],
      rule: { says: 'After I say the number, `n` has to', yes: '{down}, change, 1 less, one less', no: '{up}, {stays}, {kept}' },
      why: { says: 'If `n` stays 3, the loop', yes: '{forever}, always, over and over, again, stuck, run on', no: 'stop, end, finish, over, done, run once, run 3 times, 3 times' },
    },
  ],

  rule: {
    asks: 'What has to happen in every round?',
    about: 'right',
    right: '{down}, {changes}, 2 less, get closer, come closer, take 2, take off 2, minus 2, count down, get to 0, reach 0',
    mine: '{stays}',
    never: '{up}, add 2, more far',
  },
  why: {
    asks: 'Why do I row for ever?',
    about: 'mine',
    right: '{down}, {changes}, get to 0, get 0, reach 0, hit 0, become 0, be 0, come to 0, false, stop, end, no more',
    mine: '{stays}, always true, always yes, always more than 0, always over 0, always bigger than 0, stay over 0, true forever, still true, true, yes, always 6, still 6, same number, over 0, more than 0, 6 away, 2 away',
    always: 'only stop, only end, only finish, stop when 0, end when 0',
    half: [{ says: '{forever}, while loop, not home', asks: 'And what does the loop look at, every time?' }],
  },

  who: 'far, distance, how far, way home, number in the while, it, condition, question, answer',
  others: 'something, anything, strokes, stroke count, number of strokes, print',
  ways: { right: '', mine: '' },
  fix: 'forget a line, add a line, add far, write far, line be miss, need a line, be miss, put in the line, missing line',
  got: 'If nothing changes, I row for ever.',
}
