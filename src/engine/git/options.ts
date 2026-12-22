/**
 * Reads the options of one command: -s, -am, -mText, --short, --max-count=2.
 *
 * An option is described by a string such as 'm message =': its letter, its
 * word, and how it takes a value. '=' always needs one, '?' may have one after
 * an equals sign. Every option is known afterwards by its word, or by its
 * letter when it has no word.
 */

import { Refusal } from './refusal'
import { nearest } from './spelling'
import type { Word } from './words'

interface Shape {
  /** 'commit', for the sentences */
  command: string
  options: readonly string[]
  /** options real Git has and no job here needs, in the same form */
  outside?: readonly string[]
  /** the older commands word their complaints differently and take no shortened names */
  old?: 'diff' | 'log'
}

interface Option {
  name: string
  letter?: string
  word?: string
  value: '' | '=' | '?'
  outside: boolean
}

interface Given {
  name: string
  value?: string
  word: Word
}

export class Args {
  constructor(
    readonly given: readonly Given[],
    readonly rest: readonly Word[],
    /** how many of `rest` stand before a bare --, or -1 without one */
    readonly cut: number,
  ) {}

  has(...names: string[]): boolean {
    return this.given.some(one => names.includes(one.name))
  }
  get(...names: string[]): Given | undefined {
    return this.given.findLast(one => names.includes(one.name))
  }
  all(name: string): Given[] {
    return this.given.filter(one => one.name === name)
  }
}

function read(text: string, outside: boolean): Option {
  const parts = text.split(' ')
  const value = ['=', '?'].includes(parts.at(-1)!) ? (parts.pop() as '=' | '?') : ''
  const letter = parts.find(part => part.length === 1)
  const word = parts.find(part => part.length > 1)
  return { name: word ?? letter!, letter, word, value, outside }
}

export function parse(shape: Shape, words: readonly Word[]): Args {
  const known = [...shape.options.map(o => read(o, false)), ...(shape.outside ?? []).map(o => read(o, true))]
  const given: Given[] = []
  const rest: Word[] = []
  let cut = -1

  const refuse = (said: string, help: string, reason: string, word: Word, name: string, near?: string): never => {
    throw new Refusal(said, help, { reason, word, name, near })
  }
  const missing = (option: Option, word: Word, long: boolean): never => {
    const typed = long ? '--' + option.word : '-' + option.letter
    const said =
      shape.old === 'log' ? `error: ${typed} requires an argument` : long ? `error: option \`${option.word}' requires a value` : `error: switch \`${option.letter}' requires a value`
    const help =
      option.name === 'message' ? 'Write the message in quotes right after it.' : `Write what ${typed} is for right after it.`
    return refuse(said, help, 'missing-value', word, typed)
  }
  /** `starts`: the options a word cut short could stand for, when there is more than one. */
  const unknown = (typed: string, word: Word, long: boolean, starts: readonly Option[] = []): never => {
    const name = typed.replace(/^-+/, '')
    const near = long ? nearest(name, known.filter(o => !o.outside && o.word).map(o => o.word!)) : undefined
    const said =
      shape.old === 'log'
        ? `fatal: unrecognized argument: ${typed}`
        : shape.old === 'diff'
          ? `error: invalid option: ${typed}`
          : starts.length > 1
            ? `error: ambiguous option: ${name} (could be --${starts[0]!.word} or --${starts[1]!.word})`
            : long
              ? `error: unknown option \`${name}'`
              : `error: unknown switch \`${name}'`
    // One dash before a whole word is read as a pile of single letters.
    const whole = word.text.startsWith('--') ? undefined : known.find(o => o.word === word.text.slice(1))
    const help = whole
      ? `An option that is a whole word takes two dashes, --${whole.word}.`
      : near
        ? `The closest option is --${near}. Look at the spelling.`
        : `git ${shape.command} has no option ${typed} here. Look at the spelling, or leave it out.`
    return refuse(said, help, 'unknown-option', word, typed, whole ? '--' + whole.word : near && '--' + near)
  }
  const accept = (option: Option, word: Word, value?: string): void => {
    if (option.outside) {
      const typed = option.word && word.text.startsWith('--') ? '--' + option.word : '-' + option.letter
      refuse(`${typed} is not used here`, `Git has that option, but no job here needs it. Leave it out.`, 'outside', word, typed)
    }
    given.push({ name: option.name, value, word })
  }

  for (let i = 0; i < words.length; i++) {
    const word = words[i]!
    const text = word.text
    if (cut >= 0 || text === '-' || !text.startsWith('-')) {
      rest.push(word)
      continue
    }
    if (text === '--') {
      cut = rest.length
      continue
    }
    if (text.startsWith('--')) {
      const [name, value] = [text.slice(2).split('=')[0]!, text.includes('=') ? text.slice(text.indexOf('=') + 1) : undefined]
      const starts = shape.old || !name ? [] : known.filter(o => o.word?.startsWith(name))
      const option = known.find(o => o.word === name) ?? (starts.length === 1 ? starts[0] : undefined)
      if (!option) unknown('--' + name, word, true, starts)
      else if (option.value === '=' && value === undefined && !option.outside) {
        const next = words[++i]
        if (!next) missing(option, word, true)
        else accept(option, word, next.text)
      } else accept(option, word, value)
      continue
    }
    if (/^-\d+$/.test(text) && known.some(o => o.letter === 'n')) {
      given.push({ name: known.find(o => o.letter === 'n')!.name, value: text.slice(1), word })
      continue
    }
    for (let j = 1; j < text.length; j++) {
      const option = known.find(o => o.letter === text[j])
      if (!option) unknown('-' + text[j], word, false)
      else if (option.value === '=' && !option.outside) {
        const next = text.slice(j + 1) || words[++i]?.text
        if (next === undefined) missing(option, word, false)
        else accept(option, word, next)
        break
      } else accept(option, word)
    }
  }
  return new Args(given, rest, cut)
}
