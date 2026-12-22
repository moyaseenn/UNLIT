/**
 * What the keys offer somebody who can't go on, in every house and on every step: N.'s notes from the start where there are
 * any, and after three programs that came out wrong and all the notes one line of the way, as often as they ask.
 */
import { expect, it } from 'vitest'
import { places } from '../../src/content/town/all.ts'
import { Floor } from '../../src/stage/floor.ts'
import { specOf, type Spec, type StepName } from '../../src/stage/spec.ts'

interface Note { note: string; code?: string }
/** The desk with nothing on it but the program: a stage that only writes down what it's told to show. */
function desk(spec: Spec, code: string) {
  const shown: Note[] = [], keys = { now: [] as { label: string }[] }
  const stage = { editor: { code }, scrap: (o: Note) => void shown.push(o), prompt: (p: { label: string }[]) => void (keys.now = p), press: (p: { label: string }[]) => void (keys.now = p) }
  const floor = Object.assign(Object.create(Floor.prototype), { s: { stage, spec, host: { sound: () => undefined } }, tries: 0, hints: 0, busy: false, ladder: [], rung: 0, said: null, moments: [], hands: false, asked: { code: '', times: 0 }, prompts: () => undefined })
  return { floor, shown, offers: (): string[] => [...floor.writing(), ...floor.reading()].map((p: { label: string }) => p.label) }
}

const only = process.env.HOUSES?.split(','), steps: readonly StepName[] = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2']
it.each([...places.values()].filter(p => !p.id.startsWith('git-') && (!only || only.includes(p.id))).map(p => [p.id, p] as const))('%s', async (_id, place) => {
  for (const step of steps) {
    const spec = await specOf(place, step), { floor, shown, offers } = desk(spec, spec.starter), notes = spec.scrap ? 3 + (spec.deep ? 1 : 0) : 0
    expect(offers().filter(l => l === 'Give me a hint').length, `${spec.id}, from the start`).toBe(notes ? 2 : 0)
    for (let k = 0; k < notes; k++) floor.help()
    expect(offers(), `${spec.id}: nobody gets a line for nothing`).not.toContain('Show me one line')
    floor.tries = 3
    expect(offers().filter(l => l === 'Show me one line').length, `${spec.id}, after three`).toBe(2)
    for (let k = 0; k < 3; k++) floor.help()
    expect(shown.length).toBe(notes + 3)
    for (const n of shown) { expect(n.note, spec.id).toMatch(/\S/); expect(`${n.note}${n.code ?? ''}`, spec.id).not.toMatch(/undefined|\[object/) }
    if (!spec.any) expect(shown.at(-3)!.note, spec.id).toMatch(/What does it do\?$|too much\?$|from the top\.$/)
  }
})
