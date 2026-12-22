/**
 * Reads the town the way a player will, and refuses what would let them down:
 * words that are too many or banned, jobs whose answers fail, small games that
 * can't be won, moths that can't be caught.
 *
 *   node tools/words/check.mts                     everything there is
 *   node tools/words/check.mts 65-loops deepwick-2  one building, one Great Moth
 *
 * Python runs in the python3 of this computer, which is quick. The real engines
 * run the same jobs in tests/town.
 */
import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import type { Floor, GreatMoth, Job, Opener, Place, Step } from '../../src/content/town.ts'
import { road } from '../../src/content/path.ts'
import { dialsOf, fill, settings } from '../../src/stage/dials.ts'
import { roadsFrom } from '../../src/stage/roads.ts'
import type { Test } from '../../src/content/build.ts'
import { both, hooks } from '../../src/content/judge.ts'
import { inTheGaps, mistakes } from '../../src/content/mistakes.ts'
import { before } from '../../src/content/python.ts'
import { givenNames, tonight } from '../../src/stage/given.ts'
import { broken, python, runs, sleep } from './live.mts'
import { allowedAt, houses } from './maps.mts'

const root = join(dirname(fileURLToPath(import.meta.url)), '../..')
const placeDir = join(root, 'src/content/town/places')
const mothDir = join(root, 'src/content/town/moths')
const deckDir = join(root, 'src/content/deck')

const bad: string[] = []
const soft: string[] = []
let where = ''
const no = (msg: string): void => void bad.push(`${where}: ${msg}`)
const hmm = (msg: string): void => void soft.push(`${where}: ${msg}`)

// ---- words -----------------------------------------------------------------

const banned: [RegExp, string][] = [
  [/\b(lessons?|exercises?|tasks?|courses?|students?|homework|quiz)\b/i, 'school word'],
  [/\b(kids?)\b/i, 'says kid'],
  [/\b(incorrect|well done|good job|great job|awesome|amazing|perfect|congratulations|nice work)\b/i, 'praise or verdict word'],
  [/\b(display|displays|reconcile|utilize|iterate|initialize|parameter|argument)\b/i, 'word a beginner would not use'],
  [/\b(relay|python|java\b)/i, 'names the tool'],
  [/\b\w+_next\b/, 'name ending in _next'],
  [/\b(simply|just|easy|easily|obviously|of course)\b/i, 'word that makes a hard thing sound easy'],
  [/[!]/, 'exclamation mark'],
  [/;/, 'semicolon'],
  [/[—–]/, 'long dash'],
  [/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u, 'emoji'],
  [/\b(oops|yay|hooray|don't worry|you got this|let's)\b/i, 'cheerleading'],
  [/\b(beer|wine|gun|kill|god|church|mosque|temple|bet|casino)\b/i, 'not for this town'],
]
/** Owners talk like people, so a few of these are theirs to use. */
const ownersMay = /just|perfect|easy|of course|exclamation|quiz|!/i

const words = (s: string): number => s.replace(/`[^`]*`/g, 'x').split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length

function text(s: string | undefined, what: string, limit: number, owner = false): void {
  if (s === undefined || !s.trim()) return no(`${what} is empty`)
  const n = words(s)
  if (n > limit) no(`${what} is ${n} words, the limit is ${limit}: "${s}"`)
  const bare = s.replace(/`[^`]*`/g, ' ')
  for (const [re, why] of banned) {
    const hit = re.exec(bare)
    if (hit && !(owner && ownersMay.test(hit[0]))) no(`${what} has "${hit[0]}" (${why}): "${s}"`)
  }
  if (/\s{2,}|^\s|\s$/.test(s)) no(`${what} has stray spaces: "${s}"`)
}

// ---- running things -----------------------------------------------------------

interface Ran {
  out: string
  value?: unknown
  text?: string
  printed?: string
  error?: string
  given?: Record<string, string>
  lines?: [number, number, Record<string, string>, string][]
}
interface Ask {
  id: string
  code: string
  setup?: string
  call?: string
  trace?: boolean
}
const queue: Ask[] = []
const later: ((r: Record<string, Ran>) => void)[] = []
/** A house whose programs are not Python. Its words are read here, its programs run in .cache/java-houses.mjs, with the game's own engine. */
let foreign = false
function ask(q: Omit<Ask, 'id'>): string {
  const id = `q${queue.length}`
  if (!foreign) queue.push({ id, ...q })
  return id
}
/** Check something once everything has run. Remembers which building it belongs to. */
function then(f: (r: Record<string, Ran>) => void): void {
  if (foreign) return
  const here = where
  later.push(r => {
    where = here
    f(r)
  })
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b)
const tidy = (s: unknown): string => String(s).replace(/\s+$/, '')

function passes(job: Job, code: string): (r: Record<string, Ran>) => { ok: boolean; note: string } {
  if (job.mode === 'stdout') {
    const ids = job.checks.map(c => ask({ code, setup: c.setup }))
    return r => {
      for (const [i, id] of ids.entries()) {
        const got = r[id]!
        if (got.error) return { ok: false, note: `night ${i + 1}: ${got.error}` }
        if (tidy(got.out) !== tidy(job.checks[i]!.want)) return { ok: false, note: `night ${i + 1}: said ${JSON.stringify(got.out)}, wanted ${JSON.stringify(job.checks[i]!.want)}` }
      }
      return { ok: true, note: '' }
    }
  }
  const ids = job.checks.map(c => ask({ code: (c.setup ? `${c.setup}\n` : '') + code, call: c.call }))
  return r => {
    for (const [i, id] of ids.entries()) {
      const got = r[id]!
      if (got.error) return { ok: false, note: `night ${i + 1}: ${got.error}` }
      if (!same(got.value, job.checks[i]!.want) && !(typeof got.value === 'number' && typeof job.checks[i]!.want === 'number' && Math.abs(got.value - Number(job.checks[i]!.want)) < 1e-6)) {
        return { ok: false, note: `night ${i + 1}: gave ${got.text}, wanted ${JSON.stringify(job.checks[i]!.want)}` }
      }
    }
    return { ok: true, note: '' }
  }
}

// ---- the deck ------------------------------------------------------------------

type DeckStep = Job & { id: string; prompt: string; role?: string; use?: string }
const deck = new Map<string, DeckStep>()
for (const f of readdirSync(deckDir)) {
  if (!f.endsWith('.json') || f === 'outline.json') continue
  for (const l of JSON.parse(readFileSync(join(deckDir, f), 'utf8'))) for (const s of [...l.steps, ...l.practice]) deck.set(s.id, s)
}

const runsHere = (mode: string, id: string): boolean => (mode === 'stdout' || mode === 'function') && !/^(67|git)-/.test(id)

function jobOf(step: Step): (Job & { id?: string }) | null {
  if (typeof step.task !== 'string') return step.task
  const d = deck.get(step.task)
  if (!d) no(`the deck has no ${step.task}`)
  return d ?? null
}

/** The skills a job says it needs: known at this house, one of them what it is really about. */
function uses(s: Step, place: string): void {
  if (!s.uses) return
  const ok = allowedAt(place)
  for (const [id, share] of Object.entries(s.uses)) {
    if (!ok.has(id)) no(`uses ${id}, which nobody has taught by then`)
    if (share <= 0 || share > 1) no(`uses ${id} with ${share}, it has to be more than 0 and at most 1`)
  }
  if (!Object.values(s.uses).includes(1)) no('no skill in uses has a 1, so nobody knows what this job is about')
}

/** A frame with its gaps filled in has to be one of the answers. */
function frame(job: Job): void {
  if (!job.frame) return
  const parts = job.frame.split(/«[^»]*»/)
  if (parts.length < 2) return no('the frame has no gap')
  if (/«[^»]*[^» ][^»]*»/.test(job.frame)) no('a gap in the frame already holds the answer: only spaces belong between « and »')
  const like = new RegExp(`^${parts.map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('(.*?)')}$`)
  if (!job.answers.some(a => like.test(a))) no('no answer fits into the frame')
  const gaps = parts.length - 1
  if (!job.any && gaps > 6) hmm(`${gaps} gaps in one frame`)
}

/** A job with many right answers: its own test has to like every answer and see through every wrong program. */
const slow: (() => Promise<void>)[] = []
function open(job: Job, test: Test): void {
  const at = where
  const say = (what: string): void => void bad.push(`${at}: ${what}`)
  if (job.test && new Set(job.answers).size < 2) no('a job with many right answers shows at least two of them')
  if (job.checks.some(c => c.want !== undefined)) no('a job with a test has no want, the test decides')
  slow.push(async () => {
    for (const [i, a] of job.answers.entries()) {
      const r = await broken(test, a)
      if (r) say(`its test doesn't like answer ${i + 1} on ${JSON.stringify(r.night.values ?? r.night.setup ?? {})}: ${r.says}`)
    }
    for (const w of [...(job.wrong ?? []), ...(job.starter?.trim() ? [{ code: job.starter, slip: 'is the program that is there already' }] : [])]) {
      const r = await broken(test, w.code)
      if (!r) say(`its test doesn't notice a program that ${w.slip}`)
      else if (r.says.split(/\s+/).length > 22) say(`its test says too much: "${r.says}"`)
    }
  })
}

/** Who queues up, what hangs on the ropes and what the sign drives: one for every night, short enough, and every word accounted for. */
function shapes(s: Step, job: Job): void {
  const n = job.checks.length
  if (s.queue) {
    if (s.queue.who.length !== n) no(`${s.queue.who.length} people queue up for ${n} nights`)
    for (const w of s.queue.who) text(w, 'who', 4)
    text(s.queue.grumble, 'grumble', 9, true)
    if (n < 5) no('a queue has five to eight people in it')
  }
  if (s.drive) {
    if (!s.queue) no('drive needs a queue: who or what comes by')
    const known = Object.keys(s.drive)
    for (const c of job.checks) {
      const first = String(c.want ?? '').split('\n')[0]!
      if (c.want !== undefined && !known.includes(first)) no(`nothing is driven by the word "${first}"`)
    }
    if (known.length < 2) no('drive needs at least two words')
  }
  if (s.ride) {
    const { hooks, ends } = s.ride
    if (hooks.length < 1 || hooks.length > 2) no('one hook or two')
    if (ends.length !== n) no(`${ends.length} places to stop for ${n} nights`)
    if (job.checks.some(c => c.want !== undefined)) no('a ride has no want, the hooks decide')
    for (const e of ends) for (const [name, at] of Object.entries(e)) {
      if (!hooks.includes(name)) no(`\`${name}\` ends somewhere but isn't a hook`)
      if (at < -3 || at > 12) no(`\`${name}\` ends at ${at}, ropes go from -3 to 12`)
    }
    for (const h of hooks) if (!s.job.includes(`\`${h}\``)) no(`the job never mentions the hook \`${h}\``)
    if (new Set(ends.map(e => JSON.stringify(e))).size < 2) no('every night ends at the same height')
  }
}

function step(s: Step, place: string): void {
  uses(s, place)
  text(s.ask, 'ask', 12, true)
  text(s.job, 'job', 35)
  text(s.done, 'done', 10, true)
  const job = jobOf(s)
  if (!job) return
  if (s.like !== undefined) {
    const at = where, like = s.like, all = job.checks.map(c => tonight(like, givenNames(c)))
    if (!job.test && !job.any) no('like is for jobs with many right answers, the others have their dark letters')
    if (like.split('\n').length > 5 || all.some(t => t.split('\n').some(l => l.length > 18))) no('like has room for five lines of 18 letters')
    slow.push(async () => {
      for (const [i, want] of all.entries()) if (!(await Promise.all(job.answers.map(a => python(a, before({ setup: job.checks[i]!.setup ?? '' }))))).some(r => tidy(r.out) === tidy(want))) bad.push(`${at}: no answer makes the sign that hangs beside the job on night ${i + 1}: ${JSON.stringify(want)}`)
    })
  }
  const own = typeof s.task !== 'string'
  if (!job.checks.length && job.mode !== 'git') no('no nights to run')
  shapes(s, job)
  const test = s.ride ? (job.test ? both(job.test, hooks(job.checks, s.ride)) : hooks(job.checks, s.ride)) : job.test
  if (own && !job.answers.length) no('a job of its own needs an answer')
  if (own) frame(job)
  if (test) open(job, test)
  if (runsHere(job.mode, place)) {
    if (own && !test) {
      job.answers.forEach((code, i) => {
        const run = passes(job, code)
        then(r => {
          const v = run(r)
          if (!v.ok) no(`answer ${i + 1} fails, ${v.note}`)
        })
      })
      for (const [gaps, slip] of job.fills ?? []) if (gaps.length !== inTheGaps(job)?.length) no(`"${slip}" fills ${gaps.length} gaps, and the frame has ${inTheGaps(job)?.length ?? 0}`)
      for (const w of mistakes(job)) {
        text(w.slip, 'slip', 14)
        const run = passes(job, w.code)
        if (!job.any) then(r => {
          if (run(r).ok) no(`the wrong program "${w.slip}" passes`)
        })
      }
      if (!job.any && !job.wrong?.length && !job.starter) hmm('no wrong programs written for this job')
      if (job.starter?.trim()) {
        const run = passes(job, job.starter)
        then(r => {
          if (run(r).ok) no('the program that is there already does the job')
        })
      }
    }
    // Every lantern on the board is explained, and nothing else is.
    if (job.mode === 'stdout') {
      const setups = job.checks.map(c => c.setup ?? '')
      const id = ask({ code: 'pass', setup: setups[0] })
      then(r => {
        const names = Object.keys(r[id]!.given ?? {})
        for (const n of names) {
          if (!s.given?.[n]) no(`the lantern \`${n}\` is not explained in given`)
          if (!s.job.includes(`\`${n}\``)) no(`the job never mentions \`${n}\``)
        }
        for (const n of Object.keys(s.given ?? {})) if (!names.includes(n)) no(`given explains \`${n}\`, which is not hanging there`)
      })
    }
  }
  if (job.mode === 'function') {
    // What comes in through the hatch is explained too.
    const def = /def\s+(\w+)\(([^)]*)\)/.exec(job.starter?.includes('def ') ? job.starter : (job.answers[0] ?? ''))
    const names = (def?.[2] ?? '').split(',').map(x => x.split(/[=:]/)[0]!.trim().replace(/^\*+/, '')).filter(n => n && n !== 'self')
    for (const n of names) if (!s.given?.[n] && !s.job.includes(`\`${n}\``)) no(`nobody says what \`${n}\` is`)
    const called = /^(\w+)\(/.exec(job.checks[0]?.call ?? '')?.[1]
    if (called && !job.starter?.includes(`def ${called}`) && !job.starter?.includes(`class ${called}`) && !s.job.includes(called)) no(`the job never says the name ${called}`)
  }
  for (const [n, what] of Object.entries(s.given ?? {})) text(what, `given ${n}`, 7)
  // Exact words on the sign have to be in the order.
  if (job.mode === 'stdout' && !job.any && !test) {
    const always = job.checks.map(c => String(c.want).split('\n')).reduce((a, b) => a.filter(l => b.includes(l)))
    for (const l of always) if (/[A-Za-z]/.test(l) && !['True', 'False'].includes(l) && !s.job.includes(l) && !s.like?.includes(l)) no(`the sign always says "${l}" but the job never does`)
  }
}

// ---- the small games ------------------------------------------------------------

function opener(o: Opener, f: Floor): void {
  if (o.kind === 'none' || o.kind === 'set') {
    if (o.kind === 'set') text(o.ask, 'opener ask', 10)
    return
  }
  if (o.kind === 'leap') {
    text(o.why, 'why', 14)
    for (const b of o.but ?? []) text(b, 'but', 14)
    if (new Set(o.planks).size !== 3) no('two planks say the same')
    const id = ask({ code: o.code })
    then(r => {
      const got = r[id]!
      const said = got.error ? `Error` : tidy(got.out)
      if (tidy(o.planks[o.right]) !== said) no(`leap: the program says ${JSON.stringify(said)} but the right plank is ${JSON.stringify(o.planks[o.right])}${got.error ? ` (${got.error})` : ''}`)
    })
    if (o.code.split('\n').length > 9) hmm('leap: more than 9 lines to read')
    return
  }
  if (o.kind === 'toy') {
    text(o.ask, 'opener ask', 10)
    const dials = dialsOf(o.code)
    if (!dials.length) return no('toy: no dials in the code')
    const start = ask({ code: fill(o.code, dials.map(d => d.start)) })
    const all = settings(dials).slice(0, 400)
    const ids = all.map(v => ask({ code: fill(o.code, v) }))
    then(r => {
      if (tidy(r[start]!.out) === tidy(o.goal)) no('toy: it already says the goal at the start')
      const wins = ids.filter(id => tidy(r[id]!.out) === tidy(o.goal)).length
      if (!wins) no(`toy: no setting says ${JSON.stringify(o.goal)}`)
      const broken = ids.filter(id => r[id]!.error).length
      if (broken === ids.length) no(`toy: every setting fails, ${r[ids[0]!]!.error}`)
    })
    return
  }
  if (o.kind === 'point') {
    text(o.ask, 'opener ask', 10)
    text(o.why, 'why', 16)
    const all = o.code.split('\n')
    if (!all[o.line - 1]?.trim()) no(`point: line ${o.line} is empty`)
    const id = ask({ code: o.code })
    then(r => {
      if (!r[id]!.error && tidy(r[id]!.out) === tidy(o.want)) no('point: nothing goes wrong, it says what it should')
    })
    return
  }
  if (o.kind === 'argue') {
    text(o.claim, 'claim', 12, true)
    text(o.why, 'why', 14, true)
    if (!/«[^»]*»/.test(o.night)) return no('argue: the night has no gap in it')
    if (o.proofs.length < 2) no('argue: write at least two nights that prove it')
    const asked = !/^\s*\w+\s*=[^=]/.test(o.night)
    for (const p of o.proofs) {
      const night = o.night.replace(/«[^»]*»/, p)
      const ran = asked ? ask({ code: `${o.code}\ngot = ${night}\nprint(bool(${o.holds}))` }) : ask({ code: o.code, setup: night })
      then(r => {
        const got = r[ran]!
        if (asked && !got.error && tidy(got.out.split('\n').filter(Boolean).pop()) === 'True') no(`argue: ${p} doesn't prove anything, the claim still holds`)
      })
    }
    return
  }
  // carry
  if (!o.stops.length || o.stops.length > 3) no(`carry: ${o.stops.length} stops, 1 to 3 are allowed`)
  const id = ask({ code: o.code, trace: true })
  const lines = o.code.split('\n')
  if (lines.length > 10) hmm('carry: more than 10 lines')
  then(r => {
    const got = r[id]!
    if (got.error) no(`carry: the program stops with ${got.error}`)
    const seen = got.lines ?? []
    for (const st of o.stops) {
      const at = seen.map((l, i) => ({ l, i })).filter(x => x.l[0] === st.line)[(st.visit ?? 1) - 1]
      if (!at) {
        no(`carry: line ${st.line} is not reached ${st.visit ?? 1} time(s)`)
        continue
      }
      const next = seen[at.i + 1]
      if (st.pick === 'road' || st.pick === 'out') {
        const roads = roadsFrom(lines, st.line, next?.[0] ?? 0)
        if (roads.length < 2) no(`carry: from line ${st.line} there is only one road`)
      }
      if (st.pick === 'value') {
        const printed = got.out.slice(at.l[1], next?.[1]).replace(/\n$/, '')
        const changed = Object.entries(next?.[2] ?? {}).filter(([k, v]) => at.l[2][k] !== v).map(([, v]) => v)
        const truth = printed !== '' ? printed : (changed[0] ?? '')
        if (truth === '') no(`carry: line ${st.line} makes nothing to ask about`)
        if (truth.length > 34) no(`carry: ${truth.length} letters are too many to type at line ${st.line}`)
      }
      if (st.pick === 'lantern' && Object.keys(at.l[2]).length < 2) no(`carry: at line ${st.line} there is only one lantern to choose`)
    }
  })
  void f
}

function floor(f: Floor): void {
  opener(f.opener, f)
  if (!f.tell.length || f.tell.length > 2) no('tell has one or two lines')
  f.tell.forEach((t, i) => text(t, `tell ${i + 1}`, 14))
  text(f.deep, 'deep', 62)
  f.scrap.notes.forEach((n, i) => (i < 2 ? text(n, `note ${i + 1}`, 20) : n.includes('___') || n.includes('...') ? null : no('the third note has no holes in it')))
  const shown = [f.ask, f.job, ...f.tell, f.opener.kind === 'leap' ? f.opener.why : '', 'ask' in f.opener ? f.opener.ask : '', f.done].join(' ')
  if (words(shown) > 96) hmm(`${words(shown)} words on one floor`)
}

// ---- buildings and moths ---------------------------------------------------------

/** The names a lamp's own program starts with, see docs/LAMP.md. */
const LAMP = `speed, jump, glow, trail, glide, bounce, size, cloak, hum, ghosts, hat = 6, 9, "amber", "", False, 0, 1, "rose", [], 0, ""
in_air, moving, falling, height, steps, time, lit, near = True, True, False, 3.0, 12, 40.5, 7, "Radio Tower"
def spark(n=1): pass
def say(text): pass
def note(n): pass
def flash(): pass`

/** Names already met elsewhere, so nobody turns up twice. */
const owners = new Map<string, string>()

/** What houses written since December 21 have as well: docs/WRITING.md. */
function newer(p: Place): void {
  if (p.part) text(p.part.says, 'part.says', 14)
  if (p.another) {
    const { code, line, says } = p.another
    text(says, 'another.says', 16)
    if (line < 1 || line > code.split('\n').length) no('another: there is no such line')
    const job = jobOf(p.beacon)
    const test = job && (p.beacon.ride ? (job.test ? both(job.test, hooks(job.checks, p.beacon.ride)) : hooks(job.checks, p.beacon.ride)) : job.test)
    if (test) {
      const at = where
      slow.push(async () => {
        const r = await broken(test, code)
        if (r) bad.push(`${at}: another: the beacon's test doesn't like N.'s own way: ${r.says}`)
      })
    } else if (job && runsHere(job.mode, p.id)) {
      const run = passes(job, code)
      then(r => {
        const v = run(r)
        if (!v.ok) no(`another: N.'s own way fails, ${v.note}`)
      })
    }
  }
  if (p.moment) {
    text(p.moment.told, 'moment.told', 25)
    if (p.moment.from.length < 2) no('moment: two sources, both opened')
  }
  if (p.shape === 'mend' && p.floors.some(f => typeof f.task !== 'string' && !f.task.starter)) no('a house to mend has a broken program on every floor')
  if (p.floors[2].uses && !p.floors[2].trap) hmm('the third floor has no older idea that looks as if it would do')
}

function building(p: Place, file: string): void {
  where = file
  // Git's houses are run by tests/git/houses.test.ts, with the game's own Git.
  foreign = /^(67|git)-/.test(file)
  if (p.id !== file) no(`the file is called ${file} but the building says ${p.id}`)
  if (!road.some(d => d.lessons.includes(p.id)) && !houses.has(p.id)) no('not on the road')
  newer(p)
  if (words(p.name) > 3) no(`the name "${p.name}" is over 3 words`)
  text(p.arrive, 'arrive', 12, true)
  text(p.lit, 'lit', 10, true)
  text(p.idea, 'idea', 8)
  if (p.pays) {
    text(p.pays.says, 'pays.says', 14)
    if (p.pays.code.split('\n').length > 4) no('pays is more than 4 lines')
    const id = ask({ code: p.pays.code + '\n__t = dict(speed=speed, jump=jump, glow=glow, trail=trail)', setup: LAMP })
    then(r => {
      if (r[id]!.error) no(`pays does not run in the lamp: ${r[id]!.error}`)
    })
  }
  const twin = owners.get(p.owner.name)
  if (twin && !/^git-/.test(p.id) && !/^git-/.test(twin)) no(`the owner is called ${p.owner.name}, and so is the one in ${twin}`)
  owners.set(p.owner.name, file)
  if (p.features.length < 2 || p.features.length > 3) no('two or three features, please')
  const kinds = p.floors.map(f => f.opener.kind)
  if (kinds[0] === kinds[1] || kinds[1] === kinds[2]) no(`the same small game twice running: ${kinds.join(', ')}`)
  p.floors.forEach((f, i) => {
    where = `${file} floor ${i}`
    step(f, p.id)
    floor(f)
    if (runsHere('stdout', p.id)) {
      const id = ask({ code: f.scrap.code })
      then(r => {
        if (r[id]!.error && !/input|EOF/.test(r[id]!.error!)) no(`the scrap does not run on its own: ${r[id]!.error}`)
      })
    }
  })
  where = `${file} beacon`
  step(p.beacon, p.id)
  if (p.returns.length !== 3) no('three returns')
  p.returns.forEach((v, i) => {
    where = `${file} return ${i}`
    if (words(v.who) > 5) no(`who is over 5 words: ${v.who}`)
    step(v, p.id)
  })
  where = file
  foreign = false
  const used = [...p.floors, p.beacon, ...p.returns].map(s => s.task).filter((t): t is string => typeof t === 'string')
  for (const t of new Set(used)) if (used.filter(x => x === t).length > 1) no(`${t} is used twice`)
  const dones = [...p.floors, p.beacon, ...p.returns].map(s => s.done)
  if (new Set(dones).size !== dones.length) no('two people say the same thing at the end')
}

function greatMoth(m: GreatMoth, file: string): void {
  where = `${file} moth`
  const [island, index] = file.split('-')
  const plan = road.filter(s => s.island === island)[Number(index) - 1]
  if (!plan) return no('no such district on the road')
  text(m.epithet, 'epithet', 8)
  text(m.hello, 'hello', 12, true)
  text(m.bye, 'bye', 12, true)
  if (m.eyes.length < 3 || m.eyes.length > 5) no('three to five eyes')
  m.eyes.forEach((e, i) => {
    where = `${file} moth eye ${i}`
    if (!plan.lessons.includes(e.lesson)) no(`${e.lesson} is not in this district`)
    if (!runsHere('stdout', e.lesson)) return
    const id = ask({ code: e.read, setup: 'def dark(n):\n    print(n)' })
    then(r => {
      const got = r[id]!
      if (got.error) return no(`read stops with ${got.error}`)
      const out = got.out.trim().split(/\s+/).filter(Boolean)
      if (out.some(x => !/^-?\d+$/.test(x))) no(`dark() was given something that is not a whole number: ${out.join(' ')}`)
      const gone = new Set(out.map(Number).filter(n => n >= 0 && n <= 6))
      if (gone.size < 2) no(`only ${gone.size} ledges go dark`)
      if (gone.size > 6) no('no ledge is safe')
    })
    const h = e.hit
    if (h.kind === 'throw') {
      text(h.claim, 'claim', 10)
      const pairs = h.values.map(v => {
        const name = free(h.code, h.truth)
        return [ask({ code: h.code, setup: `${name} = ${v}` }), ask({ code: h.truth, setup: `${name} = ${v}` })] as const
      })
      then(r => {
        const caught = pairs.filter(([a, b]) => r[a]!.out !== r[b]!.out || r[a]!.error !== r[b]!.error).length
        if (!caught) no('no value catches this moth')
        if (caught === 3) no('every value catches this moth, so there is nothing to work out')
        for (const [, b] of pairs) if (r[b]!.error) no(`the true program stops with ${r[b]!.error}`)
      })
    } else {
      text(h.should, 'should', 18)
      const all = h.code.split('\n')
      if (h.line < 1 || h.line > all.length) return no('mend: no such line')
      const mended = all.map((l, k) => (k === h.line - 1 ? h.right : l)).join('\n')
      if (mended === h.code) no('mend: the right line is the line that is there')
    }
  })
}

/** The one name a small program uses without making it. */
function free(a: string, b: string): string {
  const src = `${a}\n${b}`
  const made = new Set([...src.matchAll(/^\s*(\w+)\s*[-+*/]?=(?!=)/gm)].map(m => m[1]).concat([...src.matchAll(/\bfor\s+(\w+)/g)].map(m => m[1])))
  const py = new Set('print if else elif for in range and or not True False None def return while len str int float max min sum sorted list set dict lambda import from is break continue pass abs round append'.split(' '))
  const names = [...src.replace(/"[^"]*"|'[^']*'/g, '').matchAll(/(?<![.\w])([a-z_]\w*)/g)].map(m => m[1]!).filter(n => !py.has(n) && !made.has(n))
  return names[0] ?? 'x'
}

const wanted = process.argv.slice(2).filter(a => !a.startsWith('-')).map(a => basename(a, '.ts'))
const list = (dir: string): string[] => (existsSync(dir) ? readdirSync(dir).filter(f => f.endsWith('.ts')).map(f => basename(f, '.ts')).sort() : [])
const all = { places: list(placeDir), moths: list(mothDir) }
for (const w of wanted) if (!all.places.includes(w) && !all.moths.includes(w)) no(`there is no file for ${w}`)
const mine = (f: string): boolean => !wanted.length || wanted.includes(f)
// Everybody's name counts, even in the buildings that were not asked for.
for (const f of all.places.filter(f => !mine(f))) {
  const m = await import(pathToFileURL(join(placeDir, `${f}.ts`)).href).catch(() => null)
  if (m?.place) owners.set(m.place.owner.name, f)
}
const files = [...all.places.filter(mine), ...all.moths.filter(mine)]
for (const f of all.places.filter(mine)) building(((await import(pathToFileURL(join(placeDir, `${f}.ts`)).href)) as { place: Place }).place, f)
for (const f of all.moths.filter(mine)) greatMoth(((await import(pathToFileURL(join(mothDir, `${f}.ts`)).href)) as { moth: GreatMoth }).moth, f)
const ran = spawnSync('python3', [join(root, 'tools/words/run.py')], { input: JSON.stringify(queue), encoding: 'utf8', maxBuffer: 1 << 28 })
if (ran.status !== 0) {
  console.error(ran.stderr || `python3 stopped: ${ran.error?.message ?? ran.signal ?? ran.status}`)
  process.exit(2)
}
const results = JSON.parse(ran.stdout) as Record<string, Ran>
for (const f of later) f(results)
for (const f of slow) await f()
sleep()

for (const m of soft) console.log(`  look at  ${m}`)
for (const m of bad) console.log(`  WRONG    ${m}`)
console.log(`${files.length} file${files.length === 1 ? '' : 's'}, ${queue.length + runs} programs run, ${bad.length} wrong, ${soft.length} to look at`)
process.exit(bad.length ? 1 : 0)
