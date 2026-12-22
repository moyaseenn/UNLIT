/**
 * What a sentence claims. A table says for every phrase whether it is true of
 * the right program or of his. A clause talks about one of the two. So the same
 * words can be right or wrong: "it starts at 0 every time" is true of his
 * program and false as advice.
 */
import type { Clause } from './clauses'
import { OTHERS, Table, WHO, type Hit, type Span } from './phrases'
import { UNSURE, type Vocabulary } from './tidy'
import type { Claim, Idea } from './types'
import { ADVICE, FILLERS, MUST, NEGATORS, POINTERS, QUOTES } from './words/small'

export type Part = 'rule' | 'why'
type Way = 'right' | 'mine'
type Meaning =
  | { part: Part; holds: Way | 'always' | 'never' }
  | { part: Part; asks: string }
  | { way: Way }
  | 'fix'

/** Something that was said. `firm`: it is certain which of the two programs was meant. */
export type Said = { part: Part; right: boolean; firm: boolean; phrase: string }
export type Heard = { said: Said[]; halves: { part: Part; asks: string }[]; fix: boolean; unsure: boolean }

const other = (way: Way): Way => (way === 'right' ? 'mine' : 'right')
const NO = new Set(['false', 'no', 'wrong']), YES = new Set(['true', 'yes'])

/** The tables of one idea, ready to be searched. */
export class Tables {
  readonly claims: Table<Meaning>
  readonly people: Table<typeof WHO | typeof OTHERS>

  constructor(readonly idea: Idea, words: Vocabulary) {
    this.claims = new Table(words)
    this.people = new Table(words)
    this.people.add(idea.who, WHO)
    this.people.add(idea.others, OTHERS)
    this.part('rule', idea.rule)
    this.part('why', idea.why)
    this.claims.add(idea.ways.right, { way: 'right' })
    this.claims.add(idea.ways.mine, { way: 'mine' })
    this.claims.add(idea.fix, 'fix')
  }

  private part(part: Part, { right, mine, always = '', never = '', half = [] }: Claim): void {
    for (const [holds, table] of Object.entries({ right, mine, always, never }) as [Way, string][]) this.claims.add(table, { part, holds })
    for (const { says, asks } of half) this.claims.add(says, { part, asks })
  }
}

/** Listens to a message, clause by clause. `asked` is the question he had put. */
export function listen(clauses: Clause[], { claims, people, idea }: Tables, asked: Part): Heard {
  const heard: Heard = { said: [], halves: [], fix: false, unsure: false }
  /** Which program the last clause was about, for "so", "then" and "otherwise". */
  let last: Way | undefined
  /** What was only asked: "is ten more than ten?" An answer may follow. */
  let open: { hit: Hit<Meaning>; part: Part; right: boolean } | undefined

  for (const [n, { link, words }] of clauses.entries()) {
    if (words.includes(UNSURE)) {
      heard.unsure = true
      continue
    }
    const spans = people.find(words)
    const crowd = { who: spans.filter(s => s.means.includes(WHO)), others: spans.filter(s => s.means.includes(OTHERS)) }
    const hits = claims.find(words, crowd).filter(hit => !isSomebody(hit, words, crowd.others))
    let way: Way | undefined = link === 'otherwise' || (link === 'or' && hits.length > 0 && last !== undefined && !words.slice(0, 1).some(w => NEGATORS.has(w))) ? other(last ?? 'right') : link === 'so' || (link === 'comma' && clauses[n - 1]?.link === 'if') ? last : undefined
    let firm = way !== undefined && link !== 'so'
    if (isAdvice(words) && link !== 'because' && link !== 'if') [way, firm] = ['right', true]
    let condition = link === 'if'
    let free = 0

    const verdict = answerIn(words, 0)
    if (open && verdict !== undefined && !hits.some(hit => hit.means.some(m => typeof m === 'object' && 'holds' in m))) {
      heard.said.push({ part: open.part, right: verdict === open.right, firm: true, phrase: 'answer' })
      last = idea[open.part].about
      open = undefined
    }

    for (const [i, hit] of hits.entries()) {
      const phrase = hit.at.map(place => words[place]).join(' ')
      const must = words.findIndex((w, place) => MUST.has(w) && place < hit.from)
      if (must >= 0) [way, firm] = ['right', true]
      const between = words.slice(free, hit.to + 1).filter((_, place) => !hit.at.includes(place + free))
      let turned = between.some(w => NEGATORS.has(w))
      const later = hits.slice(i + 1).some(h => h.means.some(m => typeof m === 'object' && 'holds' in m))
      const sign = hit.means.find(m => typeof m === 'object' && 'way' in m) as { way: Way } | undefined
      if (sign && (later || hit.means.length === 1)) {
        ;[way, firm] = [turned ? other(sign.way) : sign.way, true]
        free = hit.to + 1
        continue
      }
      if (hit.means.includes('fix')) heard.fix = true
      for (const m of hit.means) if (typeof m === 'object' && 'asks' in m) heard.halves.push(m)
      const roles = hit.means.filter(m => typeof m === 'object' && 'holds' in m) as { part: Part; holds: Way | 'always' | 'never' }[]
      if (!roles.length) continue
      free = hit.to + 1
      if (between.includes('notonly')) continue

      const about = whom(hit, words, crowd)
      if (about === 'others') continue
      if (about === 'only others') turned = !turned

      const role = roles.find(r => r.part === asked) ?? roles[0]!
      const fact = role.holds === 'always' || role.holds === 'never'
      if (condition && hit.at.length < 4) {
        condition = false
        if (!fact && role.part === 'rule') [way, firm] = [turned ? other(role.holds as Way) : role.holds as Way, true]
        if (fact) open = { hit, part: role.part, right: (role.holds === 'always') !== turned }
        last = way ?? last
        continue
      }
      if (fact) {
        const quoted = words.slice(Math.max(0, hit.from - 3), hit.from).some(w => QUOTES.has(w)) || words[0] === 'be'
        const answer = answerIn(words, hit.to + 1)
        if (quoted && answer === undefined) {
          open = { hit, part: role.part, right: (role.holds === 'always') !== turned }
          continue
        }
        if (answer === false) turned = !turned
      }
      for (const { part, holds } of roles) {
        const home = idea[role.part].about
        const kind = part === 'rule' && asked === 'why' && !way && holds !== 'always' && holds !== 'never' ? (turned ? other(holds) : holds) : way ?? home
        const right = (holds === 'always' || holds === kind) !== turned
        if (part === 'rule' && right && !fact && kind !== idea.rule.about) { last = kind; continue }
        heard.said.push({ part, right, firm, phrase })
        last = kind
      }
    }
  }
  return heard
}

/** "older than ten" can be what is said of the ten, or a name for the others. */
function isSomebody(hit: Hit<Meaning>, words: string[], others: Span[]): boolean {
  if (!others.some(s => s.from === hit.from && s.to === hit.to)) return false
  const before = words.slice(0, hit.from).filter(w => !FILLERS.has(w))
  return !before.length || POINTERS.has(before.at(-1)!)
}

/** Whom a phrase is about: the last one named before it, or else the next one after it. */
function whom(hit: Hit<Meaning>, words: string[], { who, others }: { who: Span[]; others: Span[] }): 'who' | 'others' | 'only others' {
  const outside = (s: Span) => s.to < hit.from || s.from > hit.to
  const likened = (s: Span) => words.slice(Math.max(0, s.from - 2), s.from).some(w => w === 'like' || w === 'as' || w === 'than')
  const all = [...who.map(s => ({ ...s, who: true })), ...others.map(s => ({ ...s, who: false }))].filter(s => outside(s) && !likened(s))
  const before = all.filter(s => s.to < hit.from).sort((a, b) => b.to - a.to)[0]
  const after = all.filter(s => s.from > hit.to).sort((a, b) => a.from - b.from)[0]
  const near = before ?? after
  if (!near || near.who) return 'who'
  const only = words.slice(Math.max(0, near.from - 4), near.to + 3).some(w => w === 'only' || w === 'just')
  return only ? 'only others' : 'others'
}

/** "Put it first" is advice, "print shows it" is not. */
function isAdvice(words: string[]): boolean {
  const first = words.findIndex(w => !['do', 'not', 'just', 'only', 'first', 'please', 'maybe', 'always', 'never', 'instead', 'notonly', 'better', 'let', 'now', 'simply', 'once'].includes(w))
  const word = words[first] ?? '', next = words[first + 1] ?? ''
  if (!ADVICE.has(word)) return false
  return !['print', 'return', 'start'].includes(word) || ['it', 'the', 'that', 'a', 'number', 'him'].includes(next)
}

/** "that is false", "the answer is no": what somebody says about a question. */
function answerIn(words: string[], from: number): boolean | undefined {
  const place = words.findIndex((w, i) => i >= from && (NO.has(w) || YES.has(w)))
  if (place < 0 || place > from + 6) return undefined
  const turned = words.slice(from, place).some(w => NEGATORS.has(w))
  return YES.has(words[place]!) !== turned
}
