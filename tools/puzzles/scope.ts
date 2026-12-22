/**
 * What has been taught by the time a player reaches a building: the programs that
 * are shown and expected there and in the ones before it on the road. Whatever a
 * puzzle shows has to be in there. The deck speaks for every lesson, and where a
 * building in town is written already, that one speaks too.
 */
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { walk } from '../../src/content/path.ts'
import type { Check, Lang, Mode } from '../../src/engine/types.ts'
import { shown, TRACKS, trackOf, type Track } from '../../src/play/puzzles.ts'
import { gitIdeas } from './git.ts'
import { ideasOf } from './runner.ts'
import type { Pool } from './workers.ts'

interface Problem {
  id: string
  mode: Mode
  answers: string[]
  checks: Check[]
}
interface Step extends Problem {
  teach?: string
  example?: string
  exampleSetup?: string
  exampleCall?: string
  predict?: { code: string; setup?: string; call?: string }
}

export interface Lesson {
  id: string
  track: Track
  /** programs its lesson in the deck shows or expects */
  deck: string[]
  /** the same for its building, or null as long as nobody has written it */
  town: string[] | null
}

const content = join(import.meta.dirname, '../../src/content')

/** Signs a text may only name, like "`<=` means at most". */
const SIGNS = new Set(['<=', '>=', '<', '>', '==', '!=', '+', '-', '*', '/', '//', '%', '**', '+=', '-=', '*=', '//=', 'and', 'or', 'in', 'not in', '&', '|'])
const named = (text: string) => [...text.matchAll(/`([^`]+)`/g)].map(([, bit]) => bit!)
const asProgram = (sign: string, track: Track) => (track === 'java' ? `x = a ${sign} b;` : `a ${sign} b`)

/** What stands around a program is read as code too, unless it is typed input or a sentence. */
const around = ({ mode, checks }: Pick<Problem, 'mode' | 'checks'>) =>
  (mode === 'java-file' || mode === 'git' ? [] : checks.slice(0, 1).flatMap(c => [c.setup, c.call]))
const programs = (list: (string | undefined)[]) => list.filter(p => p !== undefined && p !== '' && !p.startsWith('#')) as string[]

function stepPrograms(s: Step, track: Track): string[] {
  const hung: Check[] = [{ setup: s.exampleSetup, call: s.exampleCall }, { setup: s.predict?.setup, call: s.predict?.call }, ...s.checks.slice(0, 1)]
  const signs = named(s.teach ?? '').filter(bit => SIGNS.has(bit)).map(sign => asProgram(sign, track))
  return programs([s.example, s.predict?.code, s.answers[0], ...hung.flatMap(c => around({ mode: s.mode, checks: [c] })), ...signs])
}

/** A dial like {{6|1..9}} shows its first value until somebody turns it. */
const undialed = (code: string) => code.replace(/\{\{([^|}]*)\|[^}]*\}\}/g, '$1')

/** All programs of a building, wherever they stand in it, and the code its people talk about. */
function placePrograms(place: unknown, track: Track, problems: ReadonlyMap<string, Problem>): string[] {
  const out: string[] = []
  const read = (value: unknown, key: string): void => {
    if (Array.isArray(value)) {
      for (const v of value) read(v, key)
    } else if (value && typeof value === 'object') {
      // Wrong programs are only looked for, never shown.
      for (const [k, v] of Object.entries(value)) if (k !== 'wrong') read(v, k)
    } else if (typeof value === 'string') {
      const job = key === 'task' ? problems.get(value) : undefined
      if (job) out.push(...programs([job.answers[0], ...around(job)]))
      else if (['code', 'setup', 'call', 'answers'].includes(key)) out.push(...programs([undialed(value)]))
      else out.push(...named(value).map(bit => (SIGNS.has(bit) ? asProgram(bit, track) : bit)))
    }
  }
  read(place, '')
  return out
}

/** The deck squeezed names into its first lesson. On the road they have a building of their own. */
const NAMES = { from: '65-strings', to: '65-names' }
const onlySays = (program: string) => program.split('\n').every(line => /^print\("[^"]*"\)$/.test(line))

/** Every building on the road, in walking order. */
export async function readRoad(): Promise<Lesson[]> {
  const skills = TRACKS.flatMap(track => JSON.parse(readFileSync(join(content, `deck/${track}.json`), 'utf8')) as { id: string; steps: Step[]; practice: Problem[] }[])
  const steps = new Map(skills.map(s => [s.id, s.steps]))
  const problems = new Map(skills.flatMap(s => [...s.steps, ...s.practice]).map(p => [p.id, p]))
  const inDeck = (id: string, track: Track) => (steps.get(id) ?? []).flatMap(s => stepPrograms(s, track))
  return Promise.all(walk.map(async id => {
    const track = trackOf(id)
    const file = join(content, `town/places/${id}.ts`)
    const { place } = existsSync(file) ? (await import(file)) as { place: unknown } : {}
    const first = id === NAMES.from || id === NAMES.to
    const deck = first ? inDeck(NAMES.from, track).filter(p => onlySays(p) === (id === NAMES.from)) : inDeck(id, track)
    return { id, track, deck, town: place ? placePrograms(place, track, problems) : null }
  }))
}

export const langOf = (track: Track): Lang => (track === 'java' || track === 'git' ? track : 'python')

/** Only ever part of what is given: a file to read from, without a file. */
const SCENERY = new Set(['StringReader'])

/** Java names a puzzle makes itself: its classes, their methods, and the parts of a record. */
function ownNames(java: string): string[] {
  const out: string[] = []
  for (const [, name] of java.matchAll(/\b(?:class|interface|record) (\w+)/g)) out.push(name!)
  for (const [, name] of java.matchAll(/[\w>\]] (\w+)\([^()]*\)[^;{]*[;{]/g)) out.push(`.${name}`)
  for (const [, parts] of java.matchAll(/\brecord \w+\(([^)]*)\)/g)) {
    for (const part of parts!.split(',')) out.push(`.${part.trim().split(' ').at(-1)}`)
  }
  return out
}

/** Everything a player reads as code in one puzzle: the program, what stands around it and what uses it. */
function readable(mode: Mode, code: string, checks: readonly Check[]): string[] {
  const all = [shown(mode, code, checks[0] ?? {}).code]
  if (mode === 'members') all.push(...checks.map(c => c.call ?? ''))
  if (mode !== 'java-file' && mode !== 'git') all.push(...checks.map(c => c.setup ?? '').filter(s => !s.startsWith('#')))
  return all.filter(p => p)
}

/** The books of all lessons, one shelf for each language, because knowing `for` in one does not show it in the other. */
export class Books {
  private readonly taught = new Map<string, Record<'anywhere' | 'town', ReadonlySet<string>>>()
  private readonly pools: Record<'python' | 'java', Pool>

  constructor(pools: Record<'python' | 'java', Pool>) {
    this.pools = pools
  }

  private async ideas(lang: Lang, code: string): Promise<string[]> {
    return lang === 'git' ? gitIdeas(code) : ideasOf(this.pools[lang], code).catch(() => [])
  }

  /** Reads every lesson of these languages, in walking order. */
  async fill(road: readonly Lesson[], langs: ReadonlySet<Lang>): Promise<void> {
    const shelf = () => ({ anywhere: new Set<string>(), town: new Set<string>() })
    const sofar = { python: shelf(), java: shelf(), git: shelf() }
    const read = async (lang: Lang, list: string[]) => (await Promise.all(list.map(p => this.ideas(lang, p)))).flat()
    for (const { id, track, deck, town } of road) {
      const lang = langOf(track)
      if (!langs.has(lang)) continue
      const { anywhere, town: seen } = sofar[lang]
      const [inDeck, inTown] = await Promise.all([read(lang, deck), town && read(lang, town)])
      for (const idea of [...inDeck, ...(inTown ?? [])]) anywhere.add(idea)
      for (const idea of inTown ?? inDeck) seen.add(idea)
      this.taught.set(id, { anywhere: new Set(anywhere), town: new Set(seen) })
    }
  }

  /**
   * What a puzzle uses too early: `early` when neither the deck nor the town has
   * shown it by then, `unseen` when somebody who only walks through town has not.
   */
  async check({ id, track }: Lesson, mode: Mode, code: string, checks: readonly Check[]): Promise<{ early: string[]; unseen: string[] }> {
    const lang = langOf(track)
    const all = readable(mode, code, checks)
    const own = new Set([...(lang === 'java' ? ownNames(all.join('\n')) : []), ...SCENERY])
    const used = new Set((await Promise.all(all.map(p => this.ideas(lang, p)))).flat().filter(idea => !own.has(idea)))
    const { anywhere, town } = this.taught.get(id)!
    return { early: [...used].filter(idea => !anywhere.has(idea)), unseen: [...used].filter(idea => !town.has(idea)) }
  }
}
