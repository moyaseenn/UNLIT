/**
 * Builds the lesson deck from a checkout of the old game.
 *
 *   node tools/deck/extract.mjs [path to the old checkout]
 *
 * It reads the old lessons, practice bank and stored solutions, puts in the
 * hand-written answers from answers/, applies the wording fixes in fixes.mjs,
 * and writes one JSON file per track to src/content/deck/ plus a small
 * outline.json. Nothing here runs in the game.
 *
 * The rule that matters: a check is never touched. Only words, answers and the
 * shape of the data change, and the last part of this file proves it.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { edits, leftovers, rules } from './fixes.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const old = resolve(process.argv[2] ?? '/private/tmp/claude-501/s/257038339302/scratchpad/old/relay-cs')
const target = resolve(here, '../../src/content/deck')
const from = (path) => import(pathToFileURL(join(old, path)).href)

const [{ lessons }, { bank }, { rename }] = await Promise.all([
  from('runner/decks.mjs'),
  from('web/data/bank/index.mjs'),
  from('runner/parallel.mjs'),
])
const [{ ans }, { answers: gitAnswers, gitTwins }, { encore }, { fixes: workshops }] = await Promise.all([
  from('tests/fixtures.mjs'),
  from('tests/git-answers.mjs'),
  from('tests/fable-encore-answers.mjs'),
  from('tests/projects.mjs'),
])

const TRACKS = ['py1', 'git', 'py2', 'java', 'ai', 'math', 'ml']
const PREFIX = { 65: 'py1', git: 'git', 66: 'py2', 67: 'java', ai: 'ai', math: 'math', ml: 'ml' }
const trackOf = (skill) => PREFIX[skill.split('-')[0]]
/** Steps come in this order; everything after the fifth is a fresh version of an earlier one. */
const roleOf = (n) => (n < 3 ? 'guided' : n === 3 ? 'recall' : n === 4 ? 'solo' : 'encore')
const FRESH = 5

/** What is wrong with the result. Nothing is written while this has an entry. */
const problems = []
const fail = (message) => void problems.push(message)

// --- answers -----------------------------------------------------------------

/** Reads a file of blocks opened by "#@ skill/step" or "//@ skill/step". */
async function handWritten() {
  const found = new Map()
  for (const name of ['py1.py', 'py2.py', 'ai.py', 'math.py', 'ml.py', 'java.java']) {
    const text = await readFile(join(here, 'answers', name), 'utf8')
    for (const block of text.split(/^(?:#|\/\/)@ /m).slice(1)) {
      const end = block.indexOf('\n')
      const at = block.slice(0, end).trim()
      if (found.has(at)) fail(`two hand-written answers for ${at}`)
      found.set(at, block.slice(end + 1).trim())
    }
  }
  return found
}

const written = await handWritten()
const used = new Set()

/** The model answer for one step: { code, files? }. */
function answerFor(skill, n) {
  const at = `${skill.id}/${n}`
  const twin = n - FRESH
  if (written.has(at)) {
    used.add(at)
    return { code: written.get(at) }
  }
  if (workshops[skill.id]) return workshops[skill.id][n]
  if (skill.id.startsWith('git-')) {
    return { code: n < FRESH ? gitAnswers[skill.id][n] : gitTwins[skill.id][twin] }
  }
  if (n < FRESH) return { code: skill.taught?.[n] ?? ans[skill.id][n] }
  if (encore[skill.id]) return { code: encore[skill.id][twin] }
  // A fresh version asks for the same work under a new name, so its answer is
  // the first one with that name changed.
  return { code: rename(skill.stages[twin], answerFor(skill, twin).code) }
}

// --- words -------------------------------------------------------------------

/** Edits by place, so each place can be asked for its own. One edit may name several places. */
const editsAt = new Map()
for (const [places, why, change] of edits) {
  if (!why) fail(`the edit at ${places} gives no reason`)
  for (const at of places.split(' ')) {
    if (!editsAt.has(at)) editsAt.set(at, [])
    editsAt.get(at).push({ ...change, done: false })
  }
}

const ruleHits = rules.map(() => 0)

/**
 * The general rules, in order. What stands in backticks is code, so a rule only
 * sees a number there: "`km` holds" is "`0` holds" to it, and "`Crew` holds",
 * where the code is the name of a class, is "`K0` holds". `field` and `track`
 * let a rule keep to one kind of text.
 */
function plain(text, place) {
  const code = []
  let out = text.replace(/`[^`]*`/g, (span) => `\`${/^`[A-Z]\w*[a-z]\w*`$/.test(span) ? 'K' : ''}${code.push(span) - 1}\``)
  rules.forEach(([pattern, replacement, , where], n) => {
    if (where && !where(place)) return
    const next = out.replace(pattern, replacement)
    if (next !== out) ruleHits[n]++
    out = next
  })
  return out.replace(/`K?(\d+)`/g, (_, n) => code[n])
}

/**
 * Walks every learner-facing string of an object and returns a changed copy.
 * `fields` names the words; everything else is code or data and stays as it is.
 */
const WORDS = {
  title: 1, why: 1, reasoning: 1, name: 1, prompt: 1, hint: 1, teach: 1, fault: 1,
  terms: ['word', 'meaning'],
  parts: ['says'],
  notes: ['in', 'past', 'done', 'call', 'back'],
  predict: ['ask', 'why'],
  checks: ['label'],
  wrong: ['slip'],
}

function mapWords(thing, change, isGit) {
  const out = { ...thing }
  for (const [field, inner] of Object.entries(WORDS)) {
    const value = out[field]
    if (value === undefined) continue
    if (inner === 1) {
      out[field] = change(value, field)
      continue
    }
    // A git check has no code: its setup is a sentence about the folder.
    const keys = field === 'checks' && isGit ? [...inner, 'setup'] : inner
    const each = (item) => {
      if (typeof item === 'string') return change(item, field)
      const copy = { ...item }
      for (const key of keys) if (typeof copy[key] === 'string') copy[key] = change(copy[key], field)
      return copy
    }
    out[field] = Array.isArray(value) ? value.map(each) : each(value)
  }
  return out
}

/** Applies the hand edits for one place, then the general rules. */
function reword(at, thing, { isGit = false } = {}) {
  let out = thing
  for (const edit of editsAt.get(at) ?? []) {
    edit.done = true
    const { swap = [], done, ...whole } = edit
    for (const [field, value] of Object.entries(whole)) {
      if (out[field] === undefined) fail(`${at} has no ${field} to replace`)
      else if (isDeepStrictEqual(out[field], value)) fail(`the ${field} edit at ${at} changes nothing`)
      out = { ...out, [field]: value }
    }
    for (const [was, now] of swap) {
      let hits = 0
      out = mapWords(out, (text) => {
        if (!text.includes(was)) return text
        hits++
        return text.replaceAll(was, now)
      }, isGit)
      if (!hits) fail(`nothing at ${at} says: ${was}`)
    }
  }
  return mapWords(out, (text, field) => plain(text, { at, field, track: trackOf(at) }), isGit)
}

/** The name a fresh version changes, and what it becomes. */
function givenName(stage) {
  for (const word of (stage.starter + '\n' + (stage.cases[0].setup ?? '')).match(/[a-zA-Z_]\w*/g) ?? []) {
    const next = rename(stage, word)
    if (next !== word) return [word, next]
  }
  return undefined
}

/** The wording of a fresh version: the same task with its one name changed. */
function freshPrompt(skill, stage, prompt) {
  const name = givenName(stage)
  if (!name) return prompt
  const [word, next] = name
  let out = prompt.replace(/`[^`]+`/g, (span) => rename(stage, span))
  if (!out.includes(next)) out += ` Use the name \`${next}\` for \`${word}\` in this version.`
  if (skill.track === '65' && stage.mode === 'stdout' && ['old', 'start', 'last', 'stock'].includes(word)) {
    out += ' The ending `_next` marks this version of the task.'
  }
  return out
}

/**
 * The prompt after its own edits. A fresh version follows the task it was made
 * from, so fixing one fixes both. Some fresh versions are different tasks with
 * words of their own; those are recognised because they do not match.
 */
function promptFor(skill, n) {
  const stage = skill.stages[n]
  const own = (editsAt.get(`${skill.id}/${n}`) ?? []).some(
    (edit) => edit.prompt || edit.swap?.some(([was]) => stage.prompt.includes(was)),
  )
  const base = skill.stages[n - FRESH]
  if (n < FRESH || own || stage.prompt !== freshPrompt(skill, base, base.prompt)) return stage.prompt
  let words = base.prompt
  for (const edit of editsAt.get(`${skill.id}/${n - FRESH}`) ?? []) {
    if (edit.prompt) words = edit.prompt
    for (const [was, now] of edit.swap ?? []) words = words.replaceAll(was, now)
  }
  return freshPrompt(skill, base, words)
}

// --- shapes ------------------------------------------------------------------

/** Leaves out what is absent, so the files hold no empty fields. */
const tidy = (thing) => Object.fromEntries(Object.entries(thing).filter(([, value]) => value !== undefined))

/** An empty setup or call means "nothing", and is simply left out. */
const checkOf = ({ setup, call, want, label }) =>
  tidy({ setup: setup || undefined, call: call || undefined, want, label })

/** The old stepper wrote lists as list(1, 3); the game shows them as Python does. */
const pythonValue = (text) => text.replace(/^list\((.*)\)$/, '[$1]')

/** What an engine needs, shared by steps and practice problems. */
const taskOf = (stage) => ({
  mode: stage.mode,
  starter: stage.starter,
  checks: stage.cases.map(checkOf),
  files: stage.project?.files,
  list: stage.list || undefined,
  recursive: stage.recursive || undefined,
  method: stage.method,
  form: stage.form,
  memberRule: stage.memberRule,
  exercise: stage.exercise,
  fault: stage.fault,
  watch: stage.watch && { ...stage.watch, value: pythonValue(stage.watch.value) },
})

/**
 * A prediction in a class lesson may be plain statements, which have no call
 * because there is nothing to call. Those run inside main and say so.
 */
const predictOf = ({ mode, predict }) =>
  mode === 'members' && !predict.call ? { ...predict, mode: 'body' } : predict

/** Answers as text, with the changed project files beside them where there are any. */
function answersOf(list) {
  const whole = list.map((answer) => (typeof answer === 'string' ? { code: answer } : answer))
  return {
    answers: whole.map((answer) => answer.code.trimEnd()),
    answerFiles: whole.some((answer) => answer.files) ? whole.map((answer) => answer.files ?? {}) : undefined,
  }
}

function stepOf(skill, n) {
  const stage = skill.stages[n]
  const at = `${skill.id}/${n}`
  const step = tidy({
    id: at,
    name: stage.name.replace(/^Encore · /, ''),
    role: roleOf(n),
    prompt: promptFor(skill, n),
    hint: stage.hint,
    ...taskOf(stage),
    teach: stage.teach,
    example: stage.example,
    exampleSetup: stage.setup,
    exampleCall: stage.call,
    result: stage.result,
    raises: stage.raises,
    parts: stage.parts?.map(([code, says]) => ({ code, says })),
    notes: stage.notes,
    predict: stage.predict && predictOf(stage),
    ...answersOf([answerFor(skill, n)]),
  })
  return tidy(reword(at, step, { isGit: stage.mode === 'git' }))
}

function practiceOf(skill, n) {
  const problem = bank[skill.id][n]
  const at = `${skill.id}/b${n}`
  const practice = tidy({
    id: at,
    name: problem.name,
    use: problem.use,
    prompt: problem.prompt,
    hint: problem.hint,
    ...taskOf(problem),
    ...answersOf([problem.answer, problem.second]),
    wrong: problem.wrong.map(({ slip, code, files }) => tidy({ slip, code, files })),
  })
  return tidy(reword(at, practice, { isGit: problem.mode === 'git' }))
}

function skillOf(skill) {
  const words = reword(skill.id, {
    title: skill.title,
    terms: skill.terms.map(([word, meaning]) => ({ word, meaning })),
    why: skill.why,
    reasoning: skill.reasoning,
  })
  return {
    id: skill.id,
    track: trackOf(skill.id),
    ...words,
    steps: skill.stages.map((_, n) => stepOf(skill, n)),
    practice: (bank[skill.id] ?? []).map((_, n) => practiceOf(skill, n)),
  }
}

// --- proof -------------------------------------------------------------------

/** Every string a player could meet in a skill, with the place it is from. */
function* strings(value, at) {
  if (typeof value === 'string') yield [at, value]
  else if (value && typeof value === 'object') {
    for (const [key, inner] of Object.entries(value)) yield* strings(inner, `${at}.${key}`)
  }
}

function prove(deck) {
  const byId = new Map(lessons.map((lesson) => [lesson.id, lesson]))
  for (const skill of deck) {
    const source = byId.get(skill.id)
    const pairs = [
      ...skill.steps.map((step, n) => [step, source.stages[n]]),
      ...skill.practice.map((problem, n) => [problem, bank[skill.id][n]]),
    ]
    for (const [now, was] of pairs) {
      const same = now.checks.every((check, n) => {
        const before = checkOf(was.cases[n])
        return (now.mode === 'git' || check.setup === before.setup) && check.call === before.call &&
          isDeepStrictEqual(check.want, before.want)
      })
      if (now.checks.length !== was.cases.length || !same) fail(`the checks of ${now.id} changed`)
      if (now.starter !== was.starter) fail(`the starter of ${now.id} changed`)
      if (!now.answers.length || now.answers.some((answer) => !answer)) fail(`${now.id} has no answer`)
    }
  }
  const stale = [...editsAt].flatMap(([at, list]) => list.filter((edit) => !edit.done).map(() => at))
  if (stale.length) fail(`edits for places that do not exist: ${stale.join(', ')}`)
  const idle = rules.filter((_, n) => !ruleHits[n]).map(([pattern]) => String(pattern))
  if (idle.length) fail(`rules that never matched: ${idle.join(', ')}`)
  const unused = [...written.keys()].filter((at) => !used.has(at))
  if (unused.length) fail(`hand-written answers nobody uses: ${unused.join(', ')}`)
  const found = []
  for (const skill of deck) {
    for (const [at, text] of strings(skill, skill.id)) {
      const hit = leftovers(text)
      if (hit) found.push(`${at}: ${hit}`)
    }
  }
  if (found.length) fail(`words of the old game remain (${found.length}):\n  ` + found.join('\n  '))
}

// --- write -------------------------------------------------------------------

const deck = lessons.map(skillOf)
prove(deck)
if (problems.length) {
  console.error('extract: nothing written\n' + problems.join('\n'))
  process.exit(1)
}
await mkdir(target, { recursive: true })
let total = 0
for (const track of TRACKS) {
  const skills = deck.filter((skill) => skill.track === track)
  const text = JSON.stringify(skills)
  total += Buffer.byteLength(text)
  await writeFile(join(target, `${track}.json`), text + '\n')
  const steps = skills.reduce((sum, skill) => sum + skill.steps.length, 0)
  const practice = skills.reduce((sum, skill) => sum + skill.practice.length, 0)
  console.log(
    `${track.padEnd(5)} ${String(skills.length).padStart(3)} skills ${String(steps).padStart(4)} steps ` +
      `${String(practice).padStart(3)} practice ${(Buffer.byteLength(text) / 1e6).toFixed(2)} MB`,
  )
}
const outline = deck.map(({ id, track, title, steps, practice }) => ({
  id, track, title, steps: steps.length, practice: practice.length,
}))
await writeFile(join(target, 'outline.json'), JSON.stringify(outline, null, 1) + '\n')
console.log(`${deck.length} skills, ${(total / 1e6).toFixed(2)} MB, ${edits.length} edits, ${rules.length} rules`)
