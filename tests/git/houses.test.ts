/**
 * The ten houses about Git, run with the game's own Git: every answer lights its
 * floor, every small game before the writing runs and ends where it says it does.
 */
import { readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import type { Place } from '../../src/content/town'
import { demo, run } from '../../src/engine/git/core'
import { onWall } from '../../src/stage/album'
import { dialsOf, fill, settings } from '../../src/stage/dials'
import { toMoments } from '../../src/stage/script'
import deck from '../../src/content/deck/git.json'

interface DeckJob { id: string; answers: string[]; exercise: string; mode: 'git'; checks: [] }
const jobs = new Map<string, DeckJob>()
for (const s of deck as unknown as { steps: DeckJob[]; practice: DeckJob[] }[]) for (const j of [...s.steps, ...s.practice]) jobs.set(j.id, j)

const dir = 'src/content/town/places'
for (const file of readdirSync(dir).filter(f => f.startsWith('git-'))) {
  test(file, async () => {
    const { place } = (await import(`../../${dir}/${file}`)) as { place: Place }
    const steps = [...place.floors, place.beacon, ...place.returns]
    for (const [i, step] of steps.entries()) {
      const at = `${place.id} step ${i}`
      const job = jobs.get(step.task as string)
      expect(job, `${at}: no problem called ${String(step.task)}`).toBeTruthy()
      for (const code of job!.answers) expect((await run(job as never, { code })).ok, `${at}: ${code}`).toBe(true)
      expect((await run(job as never, { code: 'git status' })).ok && job!.answers[0] !== 'git status', `${at}: git status alone lights it`).toBe(false)
    }
    for (const [i, floor] of place.floors.entries()) {
      const o = floor.opener
      const at = `${place.id} floor ${i} ${o.kind}`
      const folder = floor.folder ?? jobs.get(floor.task as string)!.exercise
      const say = async (code: string) => {
        const r = await demo(folder, code)
        const m = toMoments(r.trace)
        return { error: r.error, m, last: onWall(m.at(-1)!.screen) }
      }
      if (o.kind === 'leap') {
        const r = await say(o.code)
        expect(r.error, at).toBeUndefined()
        if (o.planks[o.right] !== 'nothing at all') expect(r.last.replace(/ +/g, ' '), at).toContain(o.planks[o.right].split('\n')[0]!.replace(/ +/g, ' ').trim())
        else expect(r.last.trim(), at).toBe('')
        for (const [k, p] of o.planks.entries()) if (k !== o.right && p !== 'nothing at all' && !o.planks[o.right].includes(p)) expect(r.last, at).not.toContain(p)
      }
      if (o.kind === 'toy') {
        const dials = dialsOf(o.code)
        const all = settings(dials)
        const hits: string[] = []
        for (const v of all) {
          const r = await say(fill(o.code, v))
          expect(r.error, `${at}: ${v.join(' ')}`).toBeUndefined()
          if (r.last === o.goal) hits.push(v.join(' '))
        }
        expect(hits.length, `${at}: settings that say the goal`).toBe(1)
        expect(hits[0], at).not.toBe(dials.map(d => d.start).join(' '))
      }
      if (o.kind === 'carry') {
        const r = await say(o.code)
        expect(r.error, at).toBeUndefined()
        for (const stop of o.stops) {
          const m = r.m.find(x => x.kind === 'line' && x.line === stop.line)
          expect(m?.screen.trim().split('\n').length, `${at}: line ${stop.line} says one short line`).toBe(1)
          expect(m!.screen.trim().length, `${at}: line ${stop.line} is short enough to type`).toBeLessThan(24)
          expect(m!.screen.trim(), at).not.toBe('')
        }
      }
    }
  })
}
