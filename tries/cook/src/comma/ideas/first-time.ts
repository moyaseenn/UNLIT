/** Counting with a dictionary: a new word needs a place before you can add to it. */
import type { Idea } from '../types'
import { swap } from './swap'

const bells = `rang = {}
for bell in tune:
    if bell not in rang:
        rang[bell] = 0
    rang[bell] = rang[bell] + 1
print(rang)`

const votes = `votes = {}
for wish in wishes:
    if wish not in votes:
        votes[wish] = 0
    votes[wish] = votes[wish] + 1
print(votes)`

const coins = `paid = {}
for row in rows:
    name = row[0]
    if name not in paid:
        paid[name] = 0
    paid[name] = paid[name] + row[1]
print(paid)`

const unchecked = (code: string): string => code.replace(/ {4}if .*\n.*\n/, '')

export const firstTime: Idea = {
  id: '65.dict.count',
  wants: 'I want to know which bell rang how often.',

  job: {
    wish: 'How often did each bell ring? Write it down for me.',
    right: bells,
    slips: [
      { code: unchecked(bells), slip: 'adds to a bell that is not there yet', likely: 5, shows: 'tune = "ABBA"' },
      { code: swap(unchecked(bells), 'rang[bell] + 1', '1'), slip: 'writes 1 every time', likely: 1.5, shows: 'tune = "ABBA"' },
      { code: swap(bells, '    rang[bell] = rang', '    else:\n        rang[bell] = rang'), slip: 'does not count the first ring', likely: 1.2, shows: 'tune = "A"' },
      { code: swap(bells, 'rang[bell] = 0', 'rang[bell] = 1'), slip: 'counts the first ring twice', likely: 1, shows: 'tune = "A"' },
      { code: swap(swap(bells, 'rang[bell] = 0', 'rang[bell] = 1'), '    rang[bell] = rang[bell] + 1', '    else:\n        rang[bell] = 2'), slip: 'never counts past two', likely: 0.6, shows: 'tune = "CCC"' },
      { code: swap(bells, 'rang = {}', 'rang = {tune[0]: 0}'), slip: 'needs a first bell to start with', likely: 0.4, shows: 'tune = ""' },
    ],
    runs: ['tune = "ABBA"', 'tune = "A"', 'tune = "CCC"', 'tune = ""', 'tune = "ABC"', 'tune = "AAB"', 'tune = "CABAC"', 'tune = "BB"', 'tune = "ACCA"', 'tune = "CA"'],
    rule: { says: 'When a bell rings for the first time, I first', yes: 'write it down, put it in, give it 0, put 0, make a place, add it to the dictionary, start, 0, new entry, make entry, create, set 0, write 0', no: 'add one, add 1, + 1, nothing, wait, count' },
    why: { says: 'I can\'t add one to a new bell, because', yes: 'nothing there, nothing to add, no number, new', no: 'have number, have a number, in there, exist, there, in the dictionary, have a place, have count, in rang, have 0' },
  },

  fresh: [
    {
      wish: 'Count what everybody wants to drink.',
      right: votes,
      slips: [{ code: unchecked(votes), slip: 'adds to a word that is not there yet', likely: 1, shows: 'wishes = ["tea", "soup", "tea"]' }],
      runs: ['wishes = ["tea", "soup", "tea"]', 'wishes = ["milk"]', 'wishes = []', 'wishes = ["tea", "tea"]'],
      rule: { says: 'The first time somebody wants soup, soup', yes: 'put in, give it 0, get 0, own entry, new entry, entry, own place, a place, start at 0, 0, create, be add, write in, write down', no: 'one more, add one, add 1, + 1, there already, already there, nothing' },
      why: { says: '`votes["soup"] + 1` falls over the first time, because soup', yes: 'no number, new, nothing there, unknown', no: 'in there, there, have number, have a number, exist, in votes, in the dictionary, have place, have entry, have count' },
    },
    {
      wish: 'Who paid how much altogether?',
      right: coins,
      slips: [{ code: unchecked(coins), slip: 'adds to a name that is not there yet', likely: 1, shows: 'rows = [["Kim", 2], ["Bo", 3], ["Kim", 4]]' }],
      runs: ['rows = [["Kim", 2], ["Bo", 3], ["Kim", 4]]', 'rows = [["Bo", 1]]', 'rows = []', 'rows = [["Kim", 5], ["Kim", 5]]'],
      rule: { says: 'Before I can add Kim\'s first 2 coins, I have to', yes: 'put her in, put in, write down, start her at 0, start at 0, make an entry, make a place, create, 0, add her, new entry, write her, give her 0', no: 'nothing, add them, add 2, add the 2, count, straight away, add the coin' },
      why: { says: 'Without that it breaks, because Kim', yes: 'no number, new, nothing there, unknown', no: 'in there, there, have number, have a number, exist, in paid, in the dictionary, have entry, have place, have count, have 2' },
    },
  ],

  rule: {
    asks: 'A bell rings that I never heard before. What do I do first?',
    about: 'right',
    right: 'put it in, put in, write it in, write it down, write down, start at 0, start it at, start with 0, set to 0, set it to, set to 1, give it 0, give it a number, give it a, new entry, make entry, own place, make a place, create, add it to the dictionary, add the bell, add it to rang, put on the list, enter, register, make one, say 0, with 0, save it, add it in, add it first',
    mine: 'add one, add 1, + 1, just add, do nothing, nothing, count it, count up, straight away, right away',
    never: 'by itself, on its own, on their own, by themselves, python put, python do, automatic, automatically, for you, only when hear before',
  },
  why: {
    asks: 'Why can\'t I just add one to it?',
    about: 'mine',
    right: 'in there, there already, already there, exist, have a number, have a count, have number, number there, old number, number to add, number for, something to add, in the dictionary, in rang, on the list, know it, know the bell, have a place, have entry, have value, count to add, write it down before, hear before, find it, there be c, be a, count as 0, start at 0, have 0',
    mine: 'nothing there, nothing to add, add to nothing, new key, no old number, not there, miss, unknown, no c, no bell, no such, no number, no count, no entry, no value, no place, empty, not yet, look for',
    half: [{ says: 'error, crash, break, keyerror, new, fall over', asks: 'And what is it that Python can\'t find?' }],
  },

  who: 'bell, new bell, it, first time, new one, c, that bell, key',
  others: 'old bell, other bell, second time, next time, every ring',
  ways: { right: '', mine: '' },
  fix: 'if bell, use an if, need an if, write if, use get, get with, rang 0, use not in, write rang',
  got: 'New bell, new zero. Then I count.',
}
