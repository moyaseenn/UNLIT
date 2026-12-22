/**
 * Splits what the player typed into commands and words, the way a shell does.
 *
 * Only the parts of a shell that these exercises need are here: quotes,
 * comments, `;`, `&&`, name patterns such as *.py, and `>` after echo.
 * Everything else is refused with a sentence instead of being guessed at.
 */

import { Refusal } from './refusal'

export interface Word {
  text: string
  /** where it stands in its line, from 0 */
  at: number
  end: number
  quoted: boolean
}

export interface Command {
  words: Word[]
  /** joined to the one before it with &&, so it runs only if that one worked */
  chained: boolean
  /** `> file` or `>> file` */
  into?: { file: Word; add: boolean }
}

// Phones and note apps swap straight quotes for curly ones, so either closes the other.
const DOUBLE = '"“”'
const SINGLE = "'‘’"

/** The commands on one line. */
export function split(text: string): Command[] {
  const out: Command[] = []
  let command: Command = { words: [], chained: false }
  let word: Word | undefined
  let sign: { at: number; add: boolean } | undefined

  const fail = (help: string, reason: string, at: number, end = at + 1): never => {
    throw new Refusal(`syntax error near '${text.slice(at, end)}'`, help, { reason, word: { text: text.slice(at, end), at, end, quoted: false } })
  }
  const close = (at: number): void => {
    if (!word) return
    word.end = at
    // Phones and note apps turn -- into one long dash, and ... into one sign.
    if (!word.quoted) word.text = word.text.replace(/^[—–]+(?=[a-z]|$)/i, /^.[a-z]$/i.test(word.text) ? '-' : '--').replace('…', '...')
    if (sign) command.into = { file: word, add: sign.add }
    else command.words.push(word)
    word = sign = undefined
  }
  const finish = (at: number, chained: boolean): void => {
    close(at)
    if (sign) fail('Name a file after the > sign.', 'shell', sign.at)
    if (command.words.length) out.push(command)
    else if (chained || out.length || command.chained) fail('Put a command on each side of that sign.', 'shell', at)
    command = { words: [], chained }
  }

  for (let i = 0; i < text.length; i++) {
    const c = text[i]!
    const starting = (): Word => (word ??= { text: '', at: i, end: i, quoted: false })
    if (/\s/.test(c)) close(i)
    else if (c === '#' && !word) break
    else if (DOUBLE.includes(c) || c === "'" || (SINGLE.includes(c) && !word)) {
      const marks = DOUBLE.includes(c) ? DOUBLE : SINGLE
      let end = i + 1
      while (end < text.length && !marks.includes(text[end]!)) end += text[end] === '\\' && marks === DOUBLE ? 2 : 1
      if (end >= text.length) fail('This quote never closes. Put the same mark at the end of the text.', 'quote', i, text.length)
      const now = starting()
      const inside = text.slice(i + 1, end)
      now.text += marks === DOUBLE ? inside.replace(/\\(["\\$`])/g, '$1') : inside
      now.quoted = true
      i = end
    } else if (c === '&' && text[i + 1] === '&') {
      finish(i, true)
      i++
    } else if (c === ';') finish(i, false)
    else if (c === '>') {
      close(i)
      sign = { at: i, add: text[i + 1] === '>' }
      if (sign.add) i++
    } else if (c === '$' && !word && !command.words.length && !out.length)
      fail('Leave out the $ at the start. Guides print it to mark a command.', 'prompt', i)
    else if ('|&<`$(){}'.includes(c)) fail('Only plain commands run here, one after another. Leave that sign out.', 'shell', i)
    else if (c === '\\' && i + 1 < text.length) starting().text += text[++i]
    else starting().text += c
  }
  close(text.length)
  if (sign) fail('Name a file after the > sign.', 'shell', sign.at)
  if (command.words.length) out.push(command)
  else if (command.chained) fail('Put a command on each side of the && sign.', 'shell', text.trimEnd().length - 2, text.trimEnd().length)
  return out
}

/**
 * Whether a name fits a pattern with * and ?. Only the last star ever has to
 * take more, so this stays quick for a pattern that is nothing but stars.
 */
export function fits(name: string, pattern: string): boolean {
  let [at, p, star, taken] = [0, 0, -1, 0]
  while (at < name.length) {
    if (pattern[p] === '*') [star, taken] = [p++, at]
    else if (pattern[p] === '?' || pattern[p] === name[at]) [p, at] = [p + 1, at + 1]
    else if (star >= 0) [p, at] = [star + 1, ++taken]
    else return false
  }
  return /^\**$/.test(pattern.slice(p))
}

/** The shell replaces an open pattern with the names it fits before the command ever sees it. */
export function expand(words: readonly Word[], names: readonly string[]): Word[] {
  return words.flatMap(word => {
    if (word.quoted || !/[*?]/.test(word.text)) return [word]
    const found = names.filter(name => !name.startsWith('.') && fits(name, word.text))
    return found.length ? found.map(text => ({ ...word, text })) : [word]
  })
}
