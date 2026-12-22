/**
 * Compiles and runs every Java program in the lesson deck with a real JDK.
 *
 *   node tools/deck/verify-java.mjs [--jdk <home>] [beginnings of ids ...]
 *
 * It makes the same promises as verify-python.py: answers pass every check,
 * starters and planted wrong answers fail, worked examples print their result
 * and predictions are right. It looks at what the programs print. The rules
 * about shape (`form` and `memberRule`: a field that has to be private, a file
 * that has to be closed) belong to the game's own Java engine.
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const flag = args.indexOf('--jdk')
const given = flag < 0 ? undefined : args.splice(flag, 2)[1]

/** A home folder that really holds a compiler, or undefined. */
function findJdk() {
  const asked = spawnSync('/usr/libexec/java_home', { encoding: 'utf8' })
  const homes = [given, process.env.JAVA_HOME, asked.status === 0 ? asked.stdout.trim() : undefined]
  return homes.find((home) => home && existsSync(join(home, 'bin/javac')))
}

const jdk = findJdk()
if (!jdk) {
  console.error('verify-java: no JDK found. Pass one with --jdk <home>, 17 or newer.')
  process.exit(2)
}

// --- the program around the player's lines ------------------------------------

const IMPORTS = 'import java.util.*;\nimport java.util.function.*;\nimport java.util.stream.*;\n'

/**
 * What gets compiled for one check. 'body' code goes inside main, 'members'
 * code beside it, and a 'java-file' is already a whole program that reads the
 * setup as its input.
 */
function programFor(mode, code, { setup = '', call = '' }) {
  if (mode === 'java-file') return { name: 'Main', source: code, input: setup }
  const inside = mode === 'body'
  const main = (lines) => `public static void main(String[] args) throws Exception {\n${lines}\n}\n`
  const source = `${IMPORTS}public class Solution {\n` +
    (inside ? main(`${setup}\n${code}\n${call}`) : `${code}\n${main(`${setup}\n${call}`)}`) + '}\n'
  return { name: 'Solution', source, input: '' }
}

// --- comparing ---------------------------------------------------------------

const NUMBER = /\d+(?:\.\d+)?(?:[eE][-+]?\d+)?/g
const rowsOf = (text) => text.replace(/\r\n/g, '\n').replace(/[ \t]+$/gm, '').replace(/\n+$/, '').split('\n')
const noisy = (text) => /[.eE]/.test(text) && text.replace(/[eE].*/, '').replace('.', '').replace(/^0+/, '').length >= 12
const near = (got, want) => Math.abs(got - want) <= Math.max(1, Math.abs(want)) * 1e-6

/** Exact, except that 0.30000000000000004 is as good as 0.3. */
function sameRow(got, want) {
  if (got === want) return true
  if (got.split(NUMBER).join('#') !== want.split(NUMBER).join('#')) return false
  const goal = want.match(NUMBER) ?? []
  return (got.match(NUMBER) ?? []).every((n, i) =>
    n === goal[i] || (noisy(n) && /[.eE]/.test(goal[i]) && near(Number(n), Number(goal[i]))))
}

function sameScreen(got, want) {
  const [g, w] = [rowsOf(got), rowsOf(want)]
  return g.length === w.length && g.every((row, i) => sameRow(row, w[i]))
}

// --- jobs --------------------------------------------------------------------

const jobs = []

/** One submission: its programs, and what to make of what they print. */
function add(at, kind, words, mode, code, checks, judge) {
  const programs = new Map()
  checks.forEach((check, n) => {
    const { name, source, input } = programFor(mode, code, check)
    if (!programs.has(source)) programs.set(source, { name, source, runs: [] })
    programs.get(source).runs.push({ input, n })
  })
  jobs.push({ at, kind, words, programs: [...programs.values()], ran: [], judge })
}

const deck = JSON.parse(readFileSync(join(here, '../../src/content/deck/java.json'), 'utf8'))
const wanted = ({ id }) => !args.length || args.some((start) => id.startsWith(start))
let steps = 0
for (const skill of deck) {
  for (const step of [...skill.steps, ...skill.practice].filter(wanted)) {
    steps++
    const passes = (ran) => {
      const bad = step.checks.findIndex((check, n) => ran[n]?.kind !== 'DONE' || !sameScreen(ran[n].printed, check.want))
      return bad < 0 ? undefined : `check ${bad + 1}: ${ran[bad]?.words || JSON.stringify(ran[bad]?.printed)}`
    }
    const fails = (ran) => (passes(ran) ? undefined : 'passes every check')
    step.answers.forEach((code, n) => add(step.id, 'answer', `answer ${n + 1}`, step.mode, code, step.checks, passes))
    add(step.id, 'starter', 'starter', step.mode, step.starter, step.checks, fails)
    for (const { slip, code } of step.wrong ?? []) {
      add(step.id, 'wrong', `wrong answer (${slip})`, step.mode, code, step.checks, fails)
    }
    const shows = (want) => ([run]) =>
      sameScreen(run.printed, want) && run.kind !== 'BUILD' ? undefined : `shows ${JSON.stringify(run.printed)} ${run.words}`
    if (step.example) {
      add(step.id, 'example', 'example', step.mode, step.example,
        [{ setup: step.exampleSetup, call: step.exampleCall }], shows(step.result))
    }
    if (step.predict) {
      const { code, setup, call, options, right, mode = step.mode } = step.predict
      add(step.id, 'prediction', 'prediction', mode, code, [{ setup, call }], (ran) =>
        ran[0].words && options[right].includes(ran[0].words.replace(/^[\w.]*\./, '').replace(/:.*/s, ''))
          ? undefined : shows(options[right])(ran))
    }
  }
}

// --- running -----------------------------------------------------------------

const began = Date.now()
const encode = (text) => (text ? Buffer.from(text).toString('base64') : '-')
const decode = (text) => (text === '-' ? '' : Buffer.from(text, 'base64').toString('utf8'))
const programs = jobs.flatMap((job) => job.programs.map((program) => ({ ...program, job })))
const java = spawn(join(jdk, 'bin/java'), [join(here, 'Programs.java')], { stdio: ['pipe', 'pipe', 'inherit'] })
java.stdin.end(programs.map(({ name, source, runs }, n) =>
  [n, name, encode(source), ...runs.map((run) => encode(run.input))].join(' ')).join('\n') + '\n')
let text = ''
for await (const chunk of java.stdout) text += chunk
for (const line of text.trim().split('\n')) {
  const [program, run, kind, printed, words] = line.split(' ')
  const { job, runs } = programs[program]
  const result = { kind, printed: decode(printed), words: decode(words) || (kind === 'LATE' ? 'never finished' : '') }
  // A program that does not compile answers once for all of its checks.
  for (const { n } of kind === 'BUILD' ? runs : [runs[run]]) job.ran[n] = result
}

const tally = {}
let failed = 0
for (const { at, kind, words, ran, judge } of jobs) {
  const trouble = judge(ran)
  tally[kind] ??= { good: 0, all: 0 }
  tally[kind].all++
  if (trouble) {
    failed++
    console.log(`FAIL ${at} ${words}: ${trouble}`)
  } else tally[kind].good++
}
console.log(`${steps} steps and problems in ${((Date.now() - began) / 1000).toFixed(1)} s with ${jdk}`)
const meaning = { answer: 'answers pass', starter: 'starters fail', wrong: 'planted wrong answers fail', example: 'worked examples print their result', prediction: 'predictions are right' }
for (const [kind, { good, all }] of Object.entries(tally)) console.log(`  ${good} of ${all} ${meaning[kind]}`)
process.exit(failed ? 1 : 0)
