/**
 * Git for the factory. This is the game's own Git, bundled for node, so what
 * proves a puzzle here is the same code that judges it in the game.
 */
import { join } from 'node:path'
import { build } from 'vite'
import type * as Core from '../../src/engine/git/core.ts'
import type { Check, Task } from '../../src/engine/types.ts'
import type { Runner } from './make.ts'
import type { Judging } from './prove.ts'

const root = join(import.meta.dirname, '../..')
const outDir = join(root, '.cache/puzzles/git')

let core: Promise<typeof Core> | undefined

/** The engine writes its imports for a bundler, so it goes through one before node can read it. */
function load(): Promise<typeof Core> {
  core ??= build({
    root, configFile: false, logLevel: 'error',
    build: { ssr: 'src/engine/git/core.ts', outDir, emptyOutDir: false, minify: false, copyPublicDir: false },
  }).then(() => import(join(outDir, 'core.js')) as Promise<typeof Core>)
  return core
}

type More = Record<string, string>
const taskOf = (checks: Check[], { exercise }: More): Task => ({ id: exercise!, mode: 'git', checks, exercise })

/** What Git answers to the last line, and the line it refused, if any. */
async function reply(code: string, more: More) {
  const { demo } = await load()
  const lines = code.split('\n')
  const before = lines.length > 1 ? (await demo(more.exercise, lines.slice(0, -1).join('\n'))).out : ''
  const { out, error } = await demo(more.exercise, code)
  return { out: out.slice(before.length), err: error ? { kind: error.kind, message: error.message, line: error.line ?? null } : null }
}

async function passes(code: string, checks: Check[], more: More): Promise<boolean> {
  return (await (await load()).run(taskOf(checks, more), { code }, false)).ok
}

/** Every order of the lines that reaches the goals. A line Git refuses ends the run, so nothing can follow it. */
async function orders(lines: string[], checks: Check[], more: More) {
  const { demo } = await load()
  const good: number[][] = []
  let tried = 0
  const place = async (chosen: number[]): Promise<void> => {
    const code = chosen.map(i => lines[i]).join('\n')
    if (chosen.length === lines.length) {
      tried++
      if (await passes(code, checks, more)) good.push(chosen)
      return
    }
    // Looking ahead pays only while many orders hang on this start.
    if (chosen.length > 1 && chosen.length < lines.length - 2 && (await demo(more.exercise, code)).error) return
    const used = new Set<string>()
    for (const [i, line] of lines.entries()) {
      // Two lines with the same words are one choice.
      if (chosen.includes(i) || used.has(line)) continue
      used.add(line)
      await place([...chosen, i])
    }
  }
  await place([])
  return { ways: good.length, tried, good }
}

export const gitRunner: Runner = {
  run: (_mode, code, _check, more) => reply(code, more),
  passes: async (_mode, code, checks, more) => ({ ok: await passes(code, checks, more) }),
  orders: (_mode, lines, checks, more) => orders(lines, checks, more),
  steps: async () => null,
}

/** The same Git as the game's engine offers it, with every reply and not only the last. */
export const gitEngine: Judging = {
  run: async (task, { code }) => (await load()).run(task, { code }, false),
  demo: async (_mode, code, check) => (await load()).demo(check?.call, code),
}

/** The commands, flags and forms a run of commands uses: `git diff`, `diff --staged`, `diff a...b`. */
export function gitIdeas(code: string): string[] {
  const out = new Set<string>()
  for (const line of code.split('\n')) {
    const words = line.replace(/"[^"]*"/g, '"text"').split(/\s+/)
    const sub = words[0] === 'git' ? words[1]! : words[0]!
    out.add(words[0] === 'git' ? `git ${sub}` : `${words[0]} ${words[1]}`)
    for (const word of words.slice(words[0] === 'git' ? 2 : 1)) {
      if (word.startsWith('-')) out.add(`${sub} ${word}`)
      else if (word.includes('...')) out.add(`${sub} a...b`)
      else if (word.includes('..')) out.add(`${sub} a..b`)
      else if (word === '.') out.add(`${sub} .`)
      else if (sub === 'config') out.add(`${sub} ${word}`)
    }
  }
  return [...out]
}
