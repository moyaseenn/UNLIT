/**
 * Ready-made phrases for the tables of an idea. `{more} 10` stands for "more
 * than 10", "older than 10", "over 10" and so on. Everyday words only: what
 * belongs to one story goes into the table of that idea.
 */
export const groups: Record<string, string> = {
  // How big
  more: 'more than, bigger than, greater than, larger than, higher than, older than, over, above, beyond, past, exceed, bigger, greater',
  less: 'less than, smaller than, lower than, fewer than, younger than, under, below, beneath, smaller, fewer',
  same: 'same as, same, exactly',
  up: 'go up, get bigger, bigger, grow, rise, increase, get more, get higher, higher, climb, count up, plus',
  down: 'go down, get smaller, smaller, shrink, less, decrease, lower, reduce, subtract, take off, take away, minus, closer, drop, count down, sink, come down, get lower, one less, be less, lose 1',
  changes: 'change, update, be different, modify, adjust, move',
  stays: 'stay, stay same, same, remain, stuck, no change, freeze',

  // In or out
  in: 'count, include, be in it, part of it, belong, cover, contain, let in, take, accept, catch, reach, let through, allow',
  out: 'leave out, skip, miss, exclude, ignore, forget, overlook, leave behind, throw out, cut off, jump over, fall through, shut out, pass over, drop',

  // When and how often
  once: 'once, only first time, just first time, single time',
  always: 'every time, every round, again, always, repeatedly, constantly, every loop, for every',
  before: 'before, first, start, beginning, begin, above, top, outside, out of the loop',

  // What becomes of something
  gone: 'gone, lose, lost, disappear, vanish, delete, erase, wipe, throw away, forget, overwrite, clear, away, remove, destroy',
  kept: 'keep, remember, stay, remain, store, save, hold, still have, still there, still in',
  reset: 'reset, start over, start again, start new, back 0, 0 again, start from 0, begin again, start from nothing, from scratch, restart, become 0, turn 0, begin from 0, start at 0 again',

  // Giving and showing
  hands: 'give back, hand back, return it, return to, return number, return answer, return result, return that, return 18, hand over, pass back, send back, come back, go back, give him, give to, hand him, hand to, pass on, pass to, pass over, get back, bring back, give away',
  shows: 'show, print, display, say, see, look at, read, hear, tell, shout, on the screen, on the wall, to the screen, on screen, appear',

  // Never coming to an end
  forever: 'forever, never end, never stop, endless, infinite, keep going, go on, never finish, never over, keep running, keep looping, no end, not stop, not end',

  // One thing or two
  one: 'same list, one list, one thing, same thing, only list, single list, one and same, share, only one, same one, same object, same place',
  names: 'two names, 2 names, second name, another name, other name, nickname, two labels, 2 labels, 2 nicknames, second label, other label, different name, call different',
  copy: 'copy, second list, new list, own list, another list, two lists, 2 lists, separate, different list, duplicate, two different, 2 different, clone, extra list, independent',
}
