/**
 * What Comma says in every lesson. What belongs to one idea stands with that
 * idea. At most twelve words, never praise, and he is the one who is slow.
 */
const lines = {
  mine: ['This is how I would write it.', 'I would do it like this.'],
  call: ['What will mine say? And which line does it?', 'Before I run it: what will it say?', 'What comes out of mine this time?'],
  show: ['Show me one. What do I run, and what comes out?', 'What would you run to catch me?', 'Give me one more.', 'Is there one where I still go wrong?'],
  change: ['Then it must be like this.', 'Oh. Then maybe this?', 'So that was wrong. Now this.', 'Then I had it upside down. Like this?'],
  fits: ['That one fits what I have.', 'Mine says the same there.'],
  clash: ['Both can\'t be so. Shall we run it?'],
  cannotRun: ['I can\'t run that. It should look like this:'],
  clear: ['Now I can\'t find one that goes wrong.', 'It holds. But I only did what you showed me.'],
  short: ['Say the rest?', 'And then? Say the whole thing.'],
  code: ['I can see what you would write. What does it do?', 'That is for the machine. What do you tell me?'],
  copied: ['That\'s the old lamplighter talking. What do you say?', 'I have read that one. Say it your way?'],
  question: ['That is what I asked you.'],
  heap: ['Those are the words. What about them?', 'I know the words. What happens with them?'],
  nonsense: ['I don\'t know most of those words.'],
  lost: ['I\'m not there yet.', 'I lost you somewhere.', 'Say it once more, another way?'],
  half: ['Yes, that\'s so.', 'That much I see.'],
  believe: ['You say so, so I did it.', 'All right. I did it like that.'],
  both: ['First one thing, then the other. Which is it?'],
  fix: ['That works here. Next door I did it again.', 'I changed it here. The next one went wrong again.'],
  rule: ['So that is what happens. And why?'],
  why: ['Oh. So that\'s why.'],
  likeThis: ['So like this?'],
  catch: ['Give me one where it goes wrong.'],
  works: ['That one works. Another?'],
  there: ['There it goes wrong.'],
  walk: ['Walk through it with me. One line at a time.'],
  finish: ['I start, you finish.', 'Next one. You finish.'],
  start: ['And this one?'],
  before: ['This is how I had it this morning.'],
  alone: ['Somebody else needs me. I\'ll do this one alone.', 'And one more, alone.'],
  watch: ['What will it say?'],
  later: ['Let me sleep on it. Come by tomorrow?'],
}

export type Line = keyof typeof lines

/** His lines in turn, so that he does not say the same thing twice in a row. */
export class Voice {
  private readonly used = new Map<Line, number>()

  say(line: Line): string {
    const n = this.used.get(line) ?? 0
    this.used.set(line, n + 1)
    return lines[line][n % lines[line].length]!
  }
}

export const allLines = (): string[] => Object.values(lines).flat()
