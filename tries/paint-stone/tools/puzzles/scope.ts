/**
 * What has been taught by the time a player reaches a lesson, read from the
 * deck: the programs its steps show and expect, for this lesson and the ones
 * before it.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Mode } from '../../src/engine/types.ts'
import type { Track } from '../../src/play/puzzles.ts'

interface DeckStep {
  mode: Mode
  teach?: string
  example?: string
  exampleSetup?: string
  exampleCall?: string
  predict?: { code: string; setup?: string; call?: string }
  answers?: string[]
  checks?: { setup?: string; call?: string }[]
}

export interface Lesson {
  id: string
  track: Track
  mode: Mode
  /** programs this lesson shows or expects */
  programs: string[]
}

const folder = join(import.meta.dirname, '../../src/content/deck')
const read = <T>(name: string) => JSON.parse(readFileSync(join(folder, `${name}.json`), 'utf8')) as T

/** Signs a lesson may only name in its text, like "`<=` means at most". */
const signs = new Set(['<=', '>=', '<', '>', '==', '!=', '+', '-', '*', '/', '//', '%', '**', 'and', 'or', 'in', 'not in', '&', '|'])

export function readDeck(): Lesson[] {
  const outline = read<{ id: string; track: Track }[]>('outline')
  const steps = new Map<string, DeckStep[]>()
  for (const track of new Set(outline.map(l => l.track))) {
    for (const l of read<{ id: string; steps: DeckStep[] }[]>(track)) steps.set(l.id, l.steps)
  }
  return outline.map(({ id, track }) => {
    const own = steps.get(id) ?? []
    // What stands around a program is seen as well, unless it is typed input.
    const around = own.filter(s => s.mode !== 'java-file').flatMap(s => [
      s.exampleSetup, s.exampleCall, s.predict?.setup, s.predict?.call, ...(s.checks ?? []).slice(0, 1).flatMap(c => [c.setup, c.call]),
    ]).filter(p => p && !p.startsWith('#'))
    const programs = [...own.flatMap(s => [s.example, s.predict?.code, s.answers?.[0]]), ...around].filter(p => p !== undefined)
    for (const s of own) {
      for (const [, word] of (s.teach ?? '').matchAll(/`([^`]+)`/g)) if (signs.has(word!)) programs.push(track === 'java' ? `x = a ${word} b;` : `a ${word} b`)
    }
    return { id, track, mode: own[0]?.mode ?? 'stdout', programs }
  })
}

/** Java names a puzzle makes itself: its classes, their methods, and the parts of a record. */
export function ownNames(java: string): Set<string> {
  const out = new Set<string>()
  for (const [, name] of java.matchAll(/\b(?:class|interface|record) (\w+)/g)) out.add(name!)
  for (const [, name] of java.matchAll(/[\w>\]] (\w+)\([^()]*\)[^;{]*[;{]/g)) out.add(`.${name}`)
  for (const [, parts] of java.matchAll(/\brecord \w+\(([^)]*)\)/g)) {
    for (const part of parts!.split(',')) out.add(`.${part.trim().split(' ').at(-1)}`)
  }
  return out
}
