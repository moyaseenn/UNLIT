/**
 * What a sentence claims. A table says for every phrase whether it is true of
 * the right program or of his. A clause talks about one of the two. So the same
 * words can be right or wrong: "it starts at 0 every time" is true of his
 * program, and false as advice.
 */
import type { Clause } from './clauses'
import { OTHERS, WHO, type Hit, type Span } from './phrases'
import type { Holds, Meaning, Part, Tables, Way } from './tables'
import { UNSURE } from './tidy'
import { ADVICE, FILLERS, NEGATORS, POINTERS, QUOTES } from './words/small'

/** Something that was said, and whether it is so. `guessed`: nothing in the clause told which program was meant. */
export type Said = { part: Part; right: boolean; guessed: boolean; phrase: string }

type ClaimMeaning = { part: Part; holds: Holds }
type Person = 'who' | 'others'
type Crowd = Record<Person, Span[]>

const other = (way: Way): Way => (way === 'right' ? 'mine' : 'right')
const isFact = (holds: Holds): boolean => holds === 'always' || holds === 'never'
const isSo = (holds: Holds, way: Way, turned: boolean): boolean => (holds === 'always' || holds === way) !== turned

export class Listener {
  readonly said: Said[] = []
  readonly halves: { part: Part; asks: string }[] = []
  /** A word that may have been "not". */
  unsure = false
  /** Only what to type, no reason. */
  fix = false
  /** Who was named at all, and who was named first without a word about what happens: "the last one". */
  readonly named = new Set<Person>()
  answered: Person | undefined

  /** Which program the last clause was about, for "so", "then" and "otherwise". */
  private last: Way | undefined
  /** What was only asked, "is ten more than ten?", until an answer comes. */
  private open: { part: Part; right: boolean } | undefined

  /** `asked` is the question he had put. */
  constructor(private readonly tables: Tables, private readonly asked: Part) {}

  hear(clauses: Clause[]): this {
    clauses.forEach((clause, n) => {
      if (clause.words.includes(UNSURE)) this.unsure = true
      else this.clause(clause, clauses[n - 1], clauses[n + 1])
    })
    return this
  }

  private clause({ link, words: all }: Clause, before?: Clause, after?: Clause): void {
    const { claims, people, fixes, idea } = this.tables
    const without = all[0] === 'without' && ['that', 'it', 'this'].includes(all[1] ?? '')
    const words = without ? all.slice(2) : all
    const crowd = this.crowd(words)
    const hits = claims.find(words, crowd).filter(hit => !isSomebody(hit, words, crowd.others))
    const persons = (['who', 'others'] as const).filter(person => crowd[person].length)
    persons.forEach(person => this.named.add(person))
    if (!hits.length) this.answered ??= persons[0]
    if (fixes.find(words).length) this.fix = true
    this.answer(words, hits)

    // The reason after "because" answers "why", whatever he had asked.
    const asked = link === 'because' ? 'why' : this.asked
    const onlyOthers = words.includes('only') && after?.link === 'supposed' && people.find(after.words).some(s => s.means.includes(OTHERS))
    let order = isAdvice(words) && link !== 'because' && link !== 'if'
    /** What told which program is meant, and what is only guessed. */
    let told: Way | undefined = order ? 'right' : without || link === 'otherwise' ? other(this.last ?? 'right') : link === 'or' && this.last && !NEGATORS.has(words[0]!) ? other(this.last) : undefined
    let guess: Way | undefined = link === 'so' || (link === 'comma' && before?.link === 'if') ? this.last : undefined
    const carried = guess !== undefined
    /** The first claim after "if" is only supposed. A long phrase brings its own "if" along. */
    let supposed = link === 'if'
    /** The first word that no phrase has used yet. A "not" turns only the next phrase. */
    let free = 0, wasTurned = false

    for (const [i, hit] of hits.entries()) {
      const said = claimsOf(hit)
      const skipped = words.slice(free, hit.to + 1).filter((_, at) => !hit.at.includes(at + free))
      let turned = skipped.some(word => NEGATORS.has(word)) !== onlyOthers
      // "There is no C in rang": what goes on with "in" is still about the same thing.
      if (wasTurned && ['in', 'on', 'into'].includes(words[hit.from]!) && skipped.every(word => FILLERS.has(word))) turned = true
      const sign = signOf(hit)
      if (sign && (!said.length || hits.slice(i + 1).some(next => claimsOf(next).length))) {
        told = turned ? other(sign) : sign
        free = hit.to + 1
        continue
      }
      this.halves.push(...halvesOf(hit))
      if (!said.length) continue
      if (words.slice(free, hit.from).includes('must')) [told, order] = ['right', true]
      free = hit.to + 1
      if (skipped.includes('notonly')) continue

      const about = whom(hit, words, crowd)
      if (about === 'others') continue
      if (about === 'only others') turned = !turned

      const first = said.find(claim => claim.part === asked) ?? said[0]!
      const fact = isFact(first.holds)
      if (link === 'supposed' || (supposed && hit.at.length < 4)) {
        supposed = false
        if (fact) this.open = { part: first.part, right: isSo(first.holds, 'right', turned) }
        else if (first.part === 'rule' && link === 'if') told = turned ? other(first.holds as Way) : first.holds as Way
        this.last = told ?? this.last
        continue
      }
      const answer = fact ? answerIn(words, hit.to + 1) : undefined
      if (fact && answer === undefined && isQuoted(hit, words)) {
        this.open = { part: first.part, right: isSo(first.holds, 'right', turned) }
        continue
      }
      if (answer === false) turned = !turned

      // "You can't add one" tells what is not possible, not what he did.
      const cannot = first.part === 'rule' && turned && skipped.includes('can')
      const way = told ?? (cannot ? 'right' : carried && first.part === 'why' ? guess! : this.meant(first, both(said), turned, link, guess))
      for (const { part, holds } of said) {
        const right = isSo(holds, way, turned)
        const phrase = `${turned ? 'not ' : ''}${hit.at.map(at => words[at]).join(' ')}`
        if (part === 'why' && right && order && !isFact(holds)) this.fix = true
        else if (part === 'rule' && !isFact(holds) && ((right && way !== idea.rule.about) || (order && idea.rule.about === 'mine'))) continue
        else this.said.push({ part, right, guessed: told === undefined, phrase })
      }
      this.last = guess = way
      wasTurned = turned
      // "You can only add to something that is there": the rest belongs to it.
      if (first.holds === 'always' && words[hit.from] === 'only') break
    }
  }

  /** Which program is meant when nothing tells: the one he had asked about, or the one it is true of if both make sense. */
  private meant({ part, holds }: ClaimMeaning, both: boolean, turned: boolean, link: Clause['link'], guess?: Way): Way {
    const home = this.tables.idea[part].about
    const open = part === 'rule' && (this.asked === 'why' || link === 'because') || (both && this.asked === 'rule' && link === 'because')
    const ways = [...(guess ? [guess] : []), home, ...(open ? [other(home)] : [])]
    return ways.find(way => isSo(holds, way, turned)) ?? home
  }

  private crowd(words: string[]): Crowd {
    const spans = this.tables.people.find(words)
    return { who: spans.filter(s => s.means.includes(WHO)), others: spans.filter(s => s.means.includes(OTHERS)) }
  }

  /** "That is false", "the answer is no": now the open question is a claim. */
  private answer(words: string[], hits: Hit<Meaning>[]): void {
    const answer = this.open && !hits.some(hit => claimsOf(hit).length) ? answerIn(words, 0) : undefined
    if (!this.open || answer === undefined) return
    this.said.push({ part: this.open.part, right: answer === this.open.right, guessed: false, phrase: 'the answer' })
    this.last = this.tables.idea[this.open.part].about
    this.open = undefined
  }
}

const claimsOf = (hit: Hit<Meaning>) => hit.means.filter((m): m is ClaimMeaning => 'holds' in m)
/** Is it true or false for the rule and for the reason at once? */
const both = (said: ClaimMeaning[]): boolean => said.some(claim => claim.part !== said[0]!.part)
const halvesOf = (hit: Hit<Meaning>) => hit.means.filter((m): m is { part: Part; asks: string } => 'asks' in m)
const signOf = (hit: Hit<Meaning>): Way | undefined => hit.means.map(m => ('way' in m ? m.way : undefined)).find(Boolean)

/** "Older than ten" can be what is said of the ten, or a name for the others: "the ones older than ten". */
function isSomebody(hit: Hit<Meaning>, words: string[], others: Span[]): boolean {
  if (!others.some(s => s.from === hit.from && s.to === hit.to)) return false
  const before = words.slice(0, hit.from)
  const last = before.filter(word => !FILLERS.has(word)).at(-1)
  return last ? POINTERS.has(last) : !before.length
}

/** Whom a phrase is about: the last one named before it, or else the next one after it. */
function whom(hit: Hit<Meaning>, words: string[], { who, others }: Crowd): 'who' | 'others' | 'only others' {
  const aside = (s: Span) => words.slice(Math.max(0, s.from - 2), s.from).some(word => ['like', 'as', 'than', 'every', 'after', 'per'].includes(word))
  const named = [...who, ...others].filter(s => (s.to < hit.from || s.from > hit.to) && !aside(s)).sort((a, b) => a.from - b.from)
  const near = named.findLast(s => s.to < hit.from) ?? named.find(s => s.from > hit.to)
  if (!near || who.includes(near)) return 'who'
  const around = words.slice(Math.max(0, near.from - 4), near.to + 3)
  return around.includes('only') || around.includes('just') ? 'only others' : 'others'
}

const BEFORE_ADVICE = new Set(['do', 'not', 'just', 'only', 'first', 'please', 'maybe', 'always', 'never', 'instead', 'notonly', 'now', 'simply', 'once', 'at', 'least'])
const THINGS = new Set(['print', 'return', 'start', 'count', 'change', 'number'])

/** "Put it first" is advice. "Print shows it" is not, there `print` is a thing. */
function isAdvice(words: string[]): boolean {
  const first = words.findIndex(word => !BEFORE_ADVICE.has(word))
  if (first < 0 || !ADVICE.has(words[first]!)) return false
  return !THINGS.has(words[first]!) || ['it', 'the', 'that', 'a', 'him', 'at', 'with'].includes(words[first + 1] ?? '')
}

/** "You said more than ten" only tells what stands there. */
const isQuoted = (hit: Hit<Meaning>, words: string[]): boolean =>
  words[0] === 'be' || words.slice(Math.max(0, hit.from - 3), hit.from).some(word => QUOTES.has(word))

/** Yes or no, if one of them is said within a few words. */
function answerIn(words: string[], from: number): boolean | undefined {
  const at = words.findIndex((word, i) => i >= from && ['true', 'yes', 'false', 'no', 'wrong'].includes(word))
  if (at < 0 || at > from + 6) return undefined
  const turned = words.slice(from, at).some(word => NEGATORS.has(word))
  return ['true', 'yes'].includes(words[at]!) !== turned
}
