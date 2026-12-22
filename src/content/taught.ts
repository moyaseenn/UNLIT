/**
 * What somebody has met by the time they stand in front of a program: every
 * sign, word and method of Python that this step or an earlier one on the road
 * has shown to everybody. Whatever Glim says after a mistake is held against
 * this, so a hint never brings up something the game has not shown yet.
 *
 * Shown means seen by everybody who gets there: the small game, what is said
 * around it, the order and the gaps. The scrap of N. counts for its own step
 * only, because it is at hand there. What a player typed themselves they know.
 */
import type { Floor, Job, Place, Step } from './town'
import type { StepName } from '../stage/spec'
import { road } from './path'
import { places } from './town/all'

const KEYWORDS = 'False None True and as assert break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'
const BUILTINS = 'abs all any bool bytes callable chr dict divmod enumerate filter float format frozenset getattr hasattr hash hex id input int isinstance issubclass iter len list map max min next object open ord pow print property range repr reversed round set setattr sorted str sum super tuple type zip'
const MODULES = 'random math csv json datetime collections heapq os sys time string functools itertools copy unittest logging pathlib re deque heappush heappop Counter defaultdict dataclass'
const OWN = new Set(`${KEYWORDS} ${BUILTINS} ${MODULES}`.split(' '))
const METHODS = new Set('append extend insert remove pop clear index count sort reverse copy split join strip lstrip rstrip upper lower title capitalize replace find startswith endswith isdigit isalpha isalnum isspace center ljust rjust zfill keys values items get update setdefault add discard union intersection read readline readlines write writelines close popleft appendleft'.split(' '))

const SCAN = /(?<s>[rbfRBF]{0,2}(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(?<c>#[^\n]*)|(?<n>\d[\d_]*(?:\.\d+)?)|(?<w>[A-Za-z_]\w*)|(?<o>\*\*=|\/\/=|\*\*|\/\/|==|!=|<=|>=|->|\+=|-=|\*=|\/=|%=|[^\s\w])/g

/** The signs and words in a piece of code that have to be shown to somebody before they can read it. */
export function bits(code: string): Set<string> {
  const out = new Set<string>()
  /** the open brackets: what stood before each of them */
  const open: string[] = []
  let was = '', wasWord = false, before = ''
  for (const m of code.matchAll(SCAN)) {
    const { s, c, n, w, o } = m.groups!, next = code[m.index + m[0].length] ?? ''
    if (s) {
      out.add('"'); if (/\\n/.test(s)) out.add('\\n'); if (/\\["']/.test(s)) out.add('\\')
      if (/^[rb]?f/i.test(s)) { out.add('f"'); for (const part of s.matchAll(/\{([^{}]+)\}/g)) { const [code, how] = part[1]!.split(/:(?=[^\]]*$)/); for (const b of bits(code!)) out.add(b); if (how) out.add('{:}') } }
      else if (/\{[^{}]*\}/.test(s) && next === '.') out.add('.format')
    } else if (c) out.add('#')
    else if (n) { if (n.includes('.')) out.add('1.5') }
    else if (w) {
      // A value somebody hung on an object themselves (`self.drink`) is one thing, whatever it's called. What Python brings along is known by its name.
      if (was === '.') out.add(METHODS.has(w) || OWN.has(before) ? `.${w}` : '.own')
      else if (open.at(-1)?.startsWith('(') && /^\s*=(?!=)/.test(code.slice(m.index + w.length))) out.add(`${w}=`)
      else if (OWN.has(w)) out.add(w)
    } else if (o) {
      if (o === '[') { const after = wasWord || was === ')' || was === ']' || was === '"'; out.add(after ? '[i]' : '[ ]'); if (after && next === '-') out.add('[-1]'); open.push(after ? 'i' : 'l') }
      else if (o === '(') open.push(`(${wasWord ? was : ''}`)
      else if (o === '{') { out.add('{ }'); open.push('{') }
      else if (')]}'.includes(o)) open.pop()
      else if (o === ',') { if (open.at(-1) === '(print') out.add('print(a, b)') }
      else if (o === ':') { if (open.at(-1) === 'i') { out.add('[a:b]'); if (next === '-') out.add('[-1]') } }
      else if (o !== '.' && !(o === '=' && open.at(-1)?.startsWith('('))) out.add(o)
    }
    if (o === '.') before = was
    was = s ? '"' : o ?? w ?? n ?? ''; wasWord = !!w && !(KEYWORDS.split(' ').includes(w))
  }
  return out
}

/** Words about code. Each of them counts as met once somebody has said it. */
const TERMS: [string, RegExp][] = [
  ['list', /\blists?\b/i], ['loop', /\bloops?\b/i], ['function', /\bfunctions?\b/i], ['value', /\bvalues?\b/i], ['index', /\bindex(es)?\b|\bindices\b/i], ['string', /\bstrings?\b/i],
  ['parentheses', /\bparenthes[ie]s\b/i], ['square brackets', /\bsquare brackets?\b/i], ['curly brackets', /\bcurly (brackets?|braces?)\b|\bbraces?\b/i], ['colon', /\bcolons?\b/i], ['comma', /\bcommas?\b/i], ['quotes', /\bquotes?\b/i],
  ['key', /\bkeys?\b/i], ['tuple', /\btuples?\b/i], ['dictionary', /\bdictionar(y|ies)\b/i], ['object', /\bobjects?\b/i], ['method', /\bmethods?\b/i], ['module', /\bmodules?\b/i], ['whole number', /\bwhole numbers?\b/i], ['decimal', /\bdecimals?\b/i],
]
/** The words about code in a sentence, without what stands in backticks. */
export const terms = (text: string): string[] => { const plain = text.replace(/`[^`]*`/g, ' '); return TERMS.filter(([, re]) => re.test(plain)).map(([t]) => t) }

/** Everything in a sentence that has to have been shown before: the code in its backticks, and the words about code around it. */
export function needs(text: string): Set<string> {
  const out = new Set(terms(text))
  for (const [, code] of text.replace(/<class '[^']*'>/g, 'type').matchAll(/`([^`]*)`/g)) {
    const word = /^\.?([a-z]+)(\(\))?$/.exec(code!.trim())?.[1]
    // `count` alone is as good as always a name somebody gave. `.count` and `count()` are not.
    if (word && METHODS.has(word) && !OWN.has(word) && /^\.|\)$/.test(code!.trim())) out.add(`.${word}`)
    else if (/^[{}]|^\{ ?\}$/.test(code!.trim()) && code!.trim().length < 4) out.add('{ }')
    else for (const b of bits(code!)) if (!/^['…]$/.test(b)) out.add(b)
  }
  return out
}

const isFloor = (s: Step): s is Floor => 'opener' in s
const all = (code: string): string => code.replace(/\{\{([^|}]*)\|([^}]*)\}\}/g, (_, first: string, rest: string) => `${first} ${/^-?[\d.]+\.\.-?[\d.]+/.test(rest) ? '' : rest.replaceAll('|', ' ').replaceAll('","', '" "').replace(/,(?=[^\s"'])/g, ' ')}`)

/** What a step shows to everybody. `alone`: only what stands there before they have written it. */
function shown(s: Step, alone: boolean): Set<string> {
  const out = new Set<string>(), text = (t?: string): void => { if (t) for (const b of needs(t)) out.add(b) }, code = (c?: string): void => { if (c) for (const b of bits(all(c))) out.add(b) }
  text(s.ask); text(s.job); if (s.like) text(`\`${s.like}\``); for (const t of Object.values(s.given ?? {})) text(t)
  const job = typeof s.task === 'string' ? null : s.task as Job
  if (job) { code(job.starter); code(job.frame?.replace(/[«»]/g, '')); if (!alone) code(job.answers[0]) }
  if (isFloor(s)) {
    for (const t of s.tell ?? []) text(t)
    const o = s.opener
    if ('code' in o) code(o.code)
    if (o.kind === 'leap') { code(o.planks[o.right]); text(o.why) }
    if (o.kind === 'argue') { code(o.night.replace(/[«»]/g, '')); text(o.why); text(o.claim) }
    if (o.kind === 'point') { code(o.want); text(o.ask); text(o.why) }
    if (o.kind === 'toy') text(o.ask)
  }
  // The braces of a filled text are braces too.
  if (out.has('f"')) out.add('{ }')
  return out
}

const STEPS: StepName[] = ['floor0', 'floor1', 'floor2', 'beacon']
const stepOf = (p: Place, s: StepName): Step => (s === 'beacon' ? p.beacon : p.floors[Number(s.slice(-1)) as 0 | 1 | 2])

let book: Map<string, Set<string>> | null = null
/** For every step on the road what has been met before somebody gets there. */
function before(): Map<string, Set<string>> {
  if (book) return book
  book = new Map()
  const met = new Set<string>()
  for (const id of road.flatMap(r => r.lessons)) {
    const p = places.get(id); if (!p || !/^6[5689]-|^m|^ai/.test(id) || /^67-|^git-/.test(id)) continue
    for (const s of STEPS) { book.set(`${id}/${s}`, new Set(met)); for (const b of shown(stepOf(p, s), false)) met.add(b) }
    book.set(`${id}/after`, new Set(met))
  }
  return book
}

/**
 * What a small game asks somebody to say or type before anybody has shown it: for every question the signs and words that were neither met before this step
 * nor said by Glim at its start, nor seen at work on an earlier line of the same game.
 */
export function unseen(place: string, step: StepName): { line: number; code: string; odd: string[] }[] {
  const p = places.get(place), was = before().get(`${place}/${step}`), s = p && stepOf(p, step); if (!p || !was || !s || !isFloor(s) || s.opener.kind !== 'carry') return []
  const met = new Set(was); for (const b of needs(`${s.tell[0]} ${s.ask}`)) met.add(b)
  const rows = s.opener.code.split('\n'), asked = new Set(s.opener.stops.map(q => q.line)), out: { line: number; code: string; odd: string[] }[] = []
  rows.forEach((row, i) => {
    if (asked.has(i + 1)) { const odd = [...bits(row)].filter(b => !met.has(b) && b !== '"' && b !== '1.5'); if (odd.length) out.push({ line: i + 1, code: row.trim(), odd }) }
    for (const b of bits(row)) met.add(b)
  })
  return out
}

/** Everything somebody has met when they stand at this step and have not written anything yet. null: this house isn't about Python. */
export function metAt(place: string, step: StepName, scrap = true): Set<string> | null {
  const p = places.get(place), was = before().get(`${place}/${step.startsWith('return') ? 'after' : step}`); if (!p || !was) return null
  const out = new Set(was); if (step.startsWith('return')) return out
  const s = stepOf(p, step); for (const b of shown(s, true)) out.add(b)
  if (scrap && isFloor(s) && s.scrap) { for (const b of bits(`${s.scrap.code}\n${s.scrap.notes[2]}`)) out.add(b); for (const b of needs(`${s.scrap.notes[0]} ${s.scrap.notes[1]}`)) out.add(b) }
  return out
}

/** What a sentence brings up that isn't in `met` and not in the player's own program either. */
export const strange = (text: string, met: ReadonlySet<string>, own = ''): string[] => { const mine = bits(own); return [...needs(text)].filter(b => !met.has(b) && !mine.has(b)) }
