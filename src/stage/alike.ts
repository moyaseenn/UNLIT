/**
 * Is what somebody typed the same as what the machine says? Whoever has the right thing in mind is right, also when it isn't written the way the
 * machine writes it: `key` for `["key"]`, 4 for 4.0, true, three, yes. Then Glim says once how it writes that itself, and it was never a mistake.
 */
import type { Json } from '../engine/types'
import { literal } from './given'
import { shown } from './shown'

/** same: written like that. Else what is only written differently, and Glim's words about it. null: it's something else. */
export type Read = 'same' | { look: Look; says: string } | null
export type Look = 'row' | 'round' | 'curly' | 'map' | 'inside' | 'one' | 'braces' | 'quoted' | 'digits quoted' | 'unquoted' | 'quotes stay' | 'quotes go' | 'comma stays' | 'commas go' | 'gap' | 'no gap' | 'point' | 'no point' | 'number' | 'yes' | 'big' | 'letters' | 'none' | 'kind' | 'nothing' | 'new line'

const WORDS = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')
const TEN = new RegExp(`\\b(${TENS.join('|')})(?:[- ](${WORDS.slice(1, 10).join('|')}))?\\b`, 'gi'), ONE = new RegExp(`\\b(${WORDS.join('|')})\\b`, 'gi')
/** `three` as 3, `minus two` as -2, `twenty-one` as 21. Any other word stays what it is. */
export const digits = (s: string): string =>
  s.replace(TEN, (_, ten: string, one = '') => String((TENS.indexOf(ten.toLowerCase()) + 2) * 10 + Math.max(0, WORDS.indexOf(one.toLowerCase()))))
    .replace(ONE, w => String(WORDS.indexOf(w.toLowerCase())))
    .replace(/\b(?:minus|negative)\s+(?=\d)/gi, '-')

/** What a keyboard, a phone or a habit does to an answer, and nobody means anything by it. */
const tidy = (s: string): string => s.trim().replace(/[\u201c\u201d\u201e\u00ab\u00bb]/g, '"').replace(/[\u2018\u2019\u201a]/g, "'").replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, ' ')
/** The same thing written in one way: marks round it, spaces beside brackets and commas, `.5` as `0.5`. */
const even = (s: string): string => tidy(s).replace(/'/g, '"').replace(/(^|[^\w.])\.(?=\d)/g, '$10.').replace(/\s*([[\](){}])\s*/g, '$1').replace(/\s*([,:])\s*/g, '$1 ').replace(/(^|[[({,= ])[-+] (?=\d)/g, m => m.slice(0, -1)).trim()

type Loose = (s: string) => string
const quotes: Loose = s => s.replace(/"/g, '')
const brackets: Loose = s => s.replace(/[[\](){}]/g, ' ')
const commas: Loose = s => s.replace(/[,:]/g, ' ')
/** Spaces between two numbers count: 1 2 is not 12. */
const gaps: Loose = s => s.trim().replace(/(\d) +(?=\d)/g, '$1\u00a0').replace(/ +/g, '')
const point: Loose = s => s.replace(/(\d)\.0+(?!\d)/g, '$1')
const small: Loose = s => s.toLowerCase()
/** A new line inside a text, the way it is written down. */
const breaks: Loose = s => s.replace(/\\n/g, ' ')
const yes: Loose = s => s.replace(/^(yes|y|yeah|yep|right|correct|true)\W*$/i, 'true').replace(/^(no|n|nope|not|wrong|false)\W*$/i, 'false').replace(/^(nothing|none|null|nil|empty|no value)\W*$/i, 'none')
/** `<class 'str'>` for whoever says str, text or number. */
const kind: Loose = s => (/^\W*(?:string|text|word)s?\W*$/i.test(s) ? 'str' : /^\W*(?:integer|number|whole number)s?\W*$/i.test(s) ? 'int' : s.replace(/<class "?(\w+)"?>/g, '$1'))
const LOOSE: Loose[] = [yes, breaks, digits, brackets, commas, quotes, small, point, gaps]
const all = (s: string, but?: Loose): string => LOOSE.reduce((t, f) => (f === but ? t : f(t)), even(s)).replace(/\.$/, '')
/** The spaces somebody typed at both ends of a text, on purpose, because it stands in quotes. */
const edges = (s: string): string => { const [, a = '', b = ''] = /^["'](\s*).*?(\s*)["']$/.exec(s.trim()) ?? []; return `${a.length} ${b.length}` }
/** What is on the sign without a program having made it look like that: `{pet} is {age}` is only writing. */
const writing = (truth: string): boolean => !literal(truth.trim())

/** Held against the way the machine writes it: `'tea'`, `[3, 7]`, `12`. `up`: it goes up on the sign, where no quotes are needed. `name`: what it hangs under. `exact`: the line is about big letters or spaces, so those have to be right. */
export function read(said: string, truth: string, { up = false, name = '', exact = false }: { up?: boolean; name?: string; exact?: boolean } = {}): Read {
  const b = even(truth)
  if (!b || !said.trim()) return null
  // `hook = 8` for what is in the hook, and 1,000 for a thousand
  let typed = name ? said.replace(new RegExp(`^\\s*${name}\\s*(?:=|:|\\bis\\b)\\s*(?=\\S)`, 'i'), '') : said
  if (/^-?\d+(\.\d+)?$/.test(b)) typed = typed.replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
  const a = even(typed)
  if (a === b) return 'same'
  if (/^<class/.test(b) && kind(a).toLowerCase() === kind(b)) return { look: 'kind', says: `Yes. I write that \`${shown(truth)}\`.` }
  if (/^(?:""|\[\]|\{\}|\(\))$/.test(b) && /^\W*(?:nothing|empty|none|zero|0|no (?:text|words?|letters?|things?))\W*$/i.test(a)) return { look: 'nothing', says: `Yes. When nothing is in there, I write \`${shown(truth)}\`.` }
  if (all(typed) !== all(truth) || (exact && (all(typed, small) !== all(truth, small) || edges(typed) !== edges(truth)))) return null
  /** without this one way of being generous they'd be two different things */
  const by = (f: Loose): boolean => all(typed, f) !== all(truth, f), mine = shown(truth), open = up && writing(truth) ? undefined : /^[[({]/.exec(b)?.[0], text = /"[^"]*[^\d."-][^"]*"/.test(b)
  const say = (look: Look, says: string): Read => ({ look, says: `Yes. ${says}` })
  if (by(brackets)) {
    if (!open) return up ? say('braces', 'And the `{` and the `}` go up as well.') : say('one', 'It is one thing and no row, so I leave the brackets off.')
    if (open === '[') return say('row', `A row always has \`[\` and \`]\` around it${text ? ', and its words keep their quotes' : ''}.`)
    if (open === '(') return say('round', 'This kind of row has `(` and `)` around it.')
    return b.includes(':') ? say('map', 'I write that with `{` and `}` around it, and a `:` behind each name.') : say('curly', 'I write that with `{` and `}` around it.')
  }
  if (by(breaks)) return say('new line', 'Where a new line begins, I write `\\n`.')
  if (by(point)) return /\d\.0/.test(b) ? say('point', `I write it with its point, \`${mine}\`.`) : say('no point', `This one has no point, \`${mine}\`.`)
  if (by(quotes)) {
    if (open) return say('inside', 'And between the brackets, words keep their quotes.')
    if (up) return a.includes('"') ? say('quotes stay', 'The quotes stay down here. Only what is between them goes up.') : say('quotes go', 'And this time the quotes go up as well.')
    if (!b.includes('"')) return say('unquoted', 'It is a number now, so it has no quotes.')
    return text ? say('quoted', 'And in a lantern, words keep their quotes.') : say('digits quoted', 'It is writing and no number, so its quotes stay on.')
  }
  if (by(digits) && /^-?\d+(?:\.\d+)?$/.test(b)) return say('number', `I write it as a number, \`${mine}\`.`)
  if (by(digits)) { const word = (a.match(/[A-Za-z]+(?:[- ][A-Za-z]+)*/g) ?? []).find(w => digits(w) !== w); return word && /\d/.test(b) ? say('number', b === all(typed) ? `I write it as a number, \`${mine}\`.` : `I write the number as \`${/\d+/.exec(digits(word))![0]}\`.`) : say('letters', 'And the words stay exactly the way they are.') }
  if (by(yes)) { const what = b.toLowerCase(); return what === 'none' ? say('none', `For nothing I say \`${mine}\`.`) : say('yes', `For ${what === 'true' ? 'yes' : 'no'} I say \`${mine}\`.`) }
  if (/^(true|false|none)$/i.test(b)) return say('big', `I write it \`${mine}\`, with a ${/^[A-Z]/.test(mine) ? 'big' : 'small'} letter.`)
  if (by(commas) && !open) return a.includes(',') ? say('comma stays', 'The comma stays down here. One space goes up.') : b.includes(',') ? say('commas go', 'And the commas go up as well.') : 'same'
  if (by(small)) return say('letters', 'And big and small letters stay the way they are.')
  if (by(gaps) && !open) return a.length < b.length ? say('gap', 'And one space goes between them.') : say('no gap', 'And there is no space between them.')
  return 'same'
}

/** Does it count? */
export const alike = (typed: string, truth: string, up = false): boolean => read(typed, truth, { up }) !== null

/** Text on a sign: spaces at the ends of the lines don't matter. */
export const sameLines = (a: string, b: string): boolean => trimmed(a) === trimmed(b)
const trimmed = (s: string): string => s.split('\n').map(l => l.trimEnd()).join('\n').trim()

/** A plain value as JSON, from the way Python writes it. */
export function plain(r: string): Json {
  try {
    return JSON.parse(r.replace(/'/g, '"').replace(/\bTrue\b/g, 'true').replace(/\bFalse\b/g, 'false').replace(/\bNone\b/g, 'null').replace(/\(/g, '[').replace(/,?\)/g, ']')) as Json
  } catch {
    return r
  }
}

/** Held against a value from the content. */
export function sameValue(typed: string, want: Json): boolean {
  const v = literal(typed.trim())
  if (v) return JSON.stringify(plain(v.r)) === JSON.stringify(want)
  return typeof want === 'string' && typed.trim() === want
}
