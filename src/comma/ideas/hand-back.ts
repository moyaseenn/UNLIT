/**
 * `print` shows a number, `return` hands it over.
 *
 * The second example with comments. at-least.ts is about two numbers, this one
 * is about two words that seem to do the same.
 */
import type { Idea } from '../types'
import { swap } from './swap'

const tiles = `def tiles(rows, wide):
    return rows * wide`

const label = `def label(name):
    return "For " + name`

const bigger = `def bigger(a, b):
    if a > b:
        return a
    return b`

export const handBack: Idea = {
  id: '65.func.print',
  wants: 'I want the tiler to work with my number.',

  job: {
    wish: 'How many tiles for a floor? The tiler adds two spare ones.',
    right: tiles,
    slips: [
      { code: swap(tiles, 'return rows * wide', 'print(rows * wide)'), slip: 'shows the number and hands nothing back', likely: 5, shows: 'tiles(3, 6) + 2' },
      { code: swap(tiles, 'return rows * wide', 'number = rows * wide'), slip: 'works it out and keeps it', likely: 1.5, shows: 'tiles(3, 6)' },
      { code: swap(tiles, 'return rows * wide', 'print(rows * wide)\n    return rows * wide'), slip: 'shows it and hands it back as well', likely: 1, shows: 'tiles(3, 6)' },
      { code: swap(tiles, 'rows * wide', 'rows + wide'), slip: 'adds the two sides', likely: 0.8, shows: 'tiles(3, 6)' },
      { code: swap(tiles, 'rows * wide', 'rows * wide + 2'), slip: 'adds the spare ones himself', likely: 0.8, shows: 'tiles(3, 6)' },
      { code: swap(tiles, 'rows * wide', '18'), slip: 'always says 18', likely: 0.4, shows: 'tiles(2, 5)' },
    ],
    // Only the first one uses the number afterwards. That is the run that gives `print` away.
    runs: ['tiles(3, 6) + 2', 'tiles(3, 6)', 'tiles(2, 5)', 'tiles(1, 4)', 'tiles(5, 5)', 'tiles(4, 7)', 'tiles(1, 1)', 'tiles(9, 3)', 'tiles(0, 5)', 'tiles(8, 2)'],
    rule: { says: 'When the tiler asks me for a number, I have to', yes: '{hands}, return, give it, get it to him, let him have', no: '{shows}, keep' },
    why: { says: 'If I only print the number, the tiler', yes: 'nothing, none, only look, only see, look at, only hear', no: 'have it, have the number, get it, get the number, use it, work with it, do with it, add to it, can add, take it' },
  },

  fresh: [
    {
      wish: 'Write "For" and the name. The porter makes it big.',
      right: label,
      slips: [{ code: swap(label, 'return "For " + name', 'print("For " + name)'), slip: 'shows the label and hands nothing back', likely: 1, shows: 'label("Nura").upper()' }],
      runs: ['label("Nura").upper()', 'label("Bo")', 'label("Kim").upper()', 'label("Dov")'],
      rule: { says: 'The porter wants to work with my label, so I must', yes: '{hands}, return, give it, let him have, get it to him', no: '{shows}, keep' },
      why: { says: 'A printed label is on the wall, but the porter', yes: 'nothing, none, only look, only see, look at', no: 'have it, get it, use it, change it, work with it, do with it, take it, hold it, in his hand' },
    },
    {
      wish: 'Tell me the bigger one of two. The crane doubles it.',
      right: bigger,
      slips: [{ code: swap(swap(bigger, 'return a', 'print(a)'), '    return b', '    else:\n        print(b)'), slip: 'shows the bigger one and hands nothing back', likely: 1, shows: 'bigger(4, 9) * 2' }],
      runs: ['bigger(4, 9) * 2', 'bigger(9, 4)', 'bigger(3, 3)', 'bigger(9, 4) * 2', 'bigger(1, 2)'],
      rule: { says: 'The crane asked me for the bigger one, so I', yes: '{hands}, return, give it', no: '{shows}, keep' },
      why: { says: 'When I print the bigger one, the crane gets', yes: 'nothing, none, only a look', no: 'number, bigger one, bigger, it, 9, answer, what it need' },
    },
  ],

  rule: {
    asks: 'What does the tiler need me to do with the number?',
    about: 'right',
    right: '{hands}, get the number, get the 18, get it, give it, in his hand, have it, receive it, send it',
    mine: '{shows}, say it out loud, keep it',
  },
  why: {
    asks: 'I said 18. Why can\'t he add his two to it?',
    about: 'mine',
    right: '{hands}, have it, have the number, get it, get the number, use it, work with it, add to it, can add, in the program, in his hand, receive it',
    mine: 'only {shows}, just {shows}, on the screen, to the screen, on the wall, get nothing, get none, nothing back, nothing to add, nothing he can add, have nothing, for people, for looking, for eyes',
    always: '{shows} not same as give, only add to, only add something, only work with, only use what',
    // "You get None" is true, but it does not say what None has to do with print.
    half: [{ says: 'none, error, crash, break', asks: 'And where did my 18 go?' }],
  },

  who: 'tiler, one who ask, whoever ask, guy who call, one who call, caller',
  others: '',
  // `print` and `return` say which of the two somebody is talking about.
  ways: { right: 'return', mine: 'print, you say, you show' },
  fix: 'use return, write return, return insteadof print, print insteadof return, put return, replace print, change print, need return, type return, print to return',
  got: 'I put it on the wall. He needed it in his hand.',
}
