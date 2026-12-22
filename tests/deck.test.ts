/**
 * The lesson deck: all there, all answered, and in this game's own words.
 *
 * These tests read what tools/deck/extract.mjs wrote. That every answer really
 * passes its checks, and every planted mistake really fails, is proven by
 * running them: verify-python.py, verify-java.mjs and verify-git.mjs beside it.
 */
import { statSync } from 'node:fs'
import { join } from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import {
  answerOf, loadDeck, loadSkill, loadTrack, outline, taskOf, tracks, type Practice, type Skill, type Step, type Track,
} from '../src/content/deck'

const folder = join(import.meta.dirname, '../src/content/deck')

/** Skills, steps and practice problems on each track. */
const COUNTS: Record<Track, [number, number, number]> = {
  py1: [35, 355, 315],
  git: [10, 100, 90],
  py2: [34, 340, 306],
  java: [24, 240, 216],
  ai: [12, 120, 0],
  math: [32, 320, 0],
  ml: [18, 180, 0],
}
const PREFIX: Record<Track, string> = { py1: '65-', git: 'git-', py2: '66-', java: '67-', ai: 'ai-', math: 'math-', ml: 'ml-' }

/**
 * The old game's name, its buttons and its helpers. None of them exist here.
 * (The function `relay_cost` in 66-indices/b6 is about a race, and checks call it by that name.)
 */
const OLD_GAME = [
  /\brelays?\b/i,
  /\bencore ·/i,
  /\brun code\b/i,
  /\brun commands\b/i,
  /\bstart debugger\b/i,
  /\bin the debugger\b/i,
  /\bstep (?:into|over|out) (?:follows|would|this|the call)\b/i,
  /\brun to cursor\b/i,
  /\bset breakpoint\b/i,
  /\btrace my changes\b/i,
  /\bprint a clue\b/i,
  /\btutor\b/i,
  /\bthe editor\b/i,
  /\bopen (?:its )?stack trace\b/i,
  /\bpractice (?:git|area|folder|repository|copy|origin)\b/i,
]

/** Words this game never says to a player in a job, a goal or a slip. */
const NOT_OURS = /\b(?:lessons?|exercises?|students?|display(?:s|ed|ing)?|incorrect|reconcile|kids)\b/i

let deck: Skill[] = []
let problems: (Step | Practice)[] = []
beforeAll(async () => {
  deck = await loadDeck()
  problems = deck.flatMap(skill => [...skill.steps, ...skill.practice])
})

/** Every piece of text in a value, with the way to it. */
function* texts(value: unknown, at: string): Generator<[string, string]> {
  if (typeof value === 'string') yield [at, value]
  else if (value && typeof value === 'object') {
    for (const [key, inner] of Object.entries(value)) yield* texts(inner, `${at}.${key}`)
  }
}

/** What is left of a text without its code. */
const words = (text: string) => text.replace(/`[^`]*`/g, '')

/** The ids of everything that does not hold, so a failure names the places. */
const broken = <T extends { id: string }>(list: T[], holds: (one: T) => boolean) => list.filter(one => !holds(one)).map(one => one.id)

describe('the deck is complete', () => {
  it('has 165 skills, each on its own track', () => {
    expect(deck).toHaveLength(165)
    for (const track of tracks) {
      const skills = deck.filter(skill => skill.track === track)
      const steps = skills.reduce((sum, skill) => sum + skill.steps.length, 0)
      const practice = skills.reduce((sum, skill) => sum + skill.practice.length, 0)
      expect([skills.length, steps, practice], track).toEqual(COUNTS[track])
      expect(broken(skills, skill => skill.id.startsWith(PREFIX[track])), track).toEqual([])
    }
  })

  it('gives every step and problem an id of its own', () => {
    expect(problems).toHaveLength(1655 + 927)
    expect(new Set(problems.map(one => one.id)).size).toBe(problems.length)
    for (const skill of deck) {
      expect(skill.steps.map(step => step.id)).toEqual(skill.steps.map((_, n) => `${skill.id}/${n}`))
      expect(skill.practice.map(one => one.id)).toEqual(skill.practice.map((_, n) => `${skill.id}/b${n}`))
    }
  })

  it('starts every skill with three guided steps, one to recall and one to do alone', () => {
    for (const skill of deck) {
      const roles = skill.steps.map(step => step.role)
      expect(roles.slice(0, 5), skill.id).toEqual(['guided', 'guided', 'guided', 'recall', 'solo'])
      expect(new Set(roles.slice(5)), skill.id).toEqual(new Set(['encore']))
    }
  })

  it('describes every skill', () => {
    expect(broken(deck, ({ title, why, reasoning, terms }) =>
      !!title && !!why && !!reasoning && terms.length > 0 && terms.every(term => !!term.word && !!term.meaning))).toEqual([])
  })

  it('stays under six megabytes', () => {
    const size = tracks.reduce((sum, track) => sum + statSync(join(folder, `${track}.json`)).size, 0)
    expect(size).toBeLessThan(6_000_000)
  })
})

describe('every step and problem can be played', () => {
  it('has a name, a prompt, checks and an answer', () => {
    expect(broken(problems, one =>
      !!one.name && !!one.prompt && one.checks.length > 0 && one.answers.length > 0 && one.answers.every(answer => !!answer.trim()))).toEqual([])
  })

  it('has checks an engine can judge', () => {
    expect(broken(problems, one => {
      if (one.mode === 'git') return !!one.exercise && one.checks.every(check => !!check.setup)
      const called = one.mode !== 'function' || one.checks.every(check => !!check.call)
      return called && one.checks.every(check => check.want !== undefined)
    })).toEqual([])
  })

  it('shows an example, explains it line by line and asks one question on each guided step', () => {
    const guided = deck.flatMap(skill => skill.steps).filter(step => step.role === 'guided')
    expect(guided).toHaveLength(165 * 3)
    expect(broken(guided, ({ teach, example, result, parts, notes, predict }) => {
      if (!teach || !example || result === undefined || !parts?.length || !notes || !predict) return false
      const { options, right, code, why } = predict
      return notes.length === example.split('\n').length && options.length === 3 && new Set(options).size === 3 &&
        right in options && !!code && !!why
    })).toEqual([])
  })

  it('keeps a second answer and real mistakes for each practice problem', () => {
    const practice = deck.flatMap(skill => skill.practice)
    expect(broken(practice, one => one.answers.length > 1 && one.wrong.length > 1 && one.wrong.every(({ slip, code, files }, n) => {
      const same = one.answers.some((answer, a) => answer === code && (!files || JSON.stringify(files) === JSON.stringify(one.answerFiles?.[a])))
      return !!slip && !!code && !same && one.wrong.findIndex(other => other.slip === slip) === n
    }))).toEqual([])
  })
})

describe('the words belong to this game', () => {
  it('says nothing about the old one, not even in code', () => {
    const found = deck.flatMap(skill => [...texts(skill, skill.id)]).filter(([, text]) => OLD_GAME.some(old => old.test(text)))
    expect(found.map(([at, text]) => `${at}: ${text.slice(0, 120)}`)).toEqual([])
  })

  it('does not sound like a classroom in what a player works from', () => {
    const found = problems.flatMap(one => [
      one.name, one.prompt, ...one.checks.map(check => check.label ?? ''),
    ].filter(text => NOT_OURS.test(words(text))).map(text => `${one.id}: ${text.slice(0, 120)}`))
    expect(found).toEqual([])
  })

  it('writes signs the way a keyboard does, so they still work when copied into code', () => {
    const found = deck.flatMap(skill => [...texts(skill, skill.id)]).filter(([, text]) => /[−×÷≤≥≠]/.test(text))
    expect(found.map(([at, text]) => `${at}: ${text.slice(0, 120)}`)).toEqual([])
  })
})

describe('the loaders', () => {
  it('know every skill before anything is loaded', () => {
    expect(outline).toEqual(deck.map(({ id, track, title, steps, practice }) => ({ id, track, title, steps: steps.length, practice: practice.length })))
  })

  it('read a track once and find a skill by its id', async () => {
    expect(await loadTrack('py1')).toBe(await loadTrack('py1'))
    expect((await loadSkill('65-loops')).title).toBeTruthy()
    await expect(loadSkill('65-nowhere')).rejects.toThrow('65-nowhere')
  })

  it('hand an engine the task and an answer without the words around them', async () => {
    const step = (await loadSkill('65-workshop')).steps[0]!
    expect(Object.keys(taskOf(step))).not.toEqual(expect.arrayContaining(['prompt']))
    expect(taskOf(step).checks).toBe(step.checks)
    expect(answerOf(step)).toEqual({ code: step.answers[0], files: step.answerFiles![0] })
    expect(() => answerOf(step, 9)).toThrow(step.id)
  })
})
