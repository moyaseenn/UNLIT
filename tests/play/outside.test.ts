import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { bringBack, keepOutside } from '../../src/play/outside'
import { ownLights, win } from '../../src/play/progress'
import { openKeeper, type Keeper } from '../../src/play/save'

const open = () => openKeeper({ now: () => 1.8e12, calm: 0 }), AT = 'http://helper'
const light = (k: Keeper, building: string, n: 0 | 1 | 2) => k.change((p, at) => win(p, { building, light: n }, null, at))
/** what give.py does, without the files: one town for each player, the last one first */
const helper = () => {
  const towns = new Map<string, string>(), asked: string[] = []
  const ask = (async (to: string, how?: RequestInit) => {
    asked.push(to); if (to.endsWith('/kept')) return Response.json([...towns.values()].reverse())
    const who = new URL(to).searchParams.get('who')!; towns.delete(who); towns.set(who, Buffer.from(await (how!.body as Blob).arrayBuffer()).toString('base64')); return new Response('kept')
  }) as typeof fetch
  return { towns, asked, ask }
}
beforeEach(() => { vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }) })
afterEach(() => { vi.useRealTimers() })
const later = async (): Promise<void> => { await vi.advanceTimersByTimeAsync(1300); vi.useRealTimers(); await new Promise(r => setTimeout(r, 60)); vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }) }

test('a browser that forgot everything gets the lights back from the helper', async () => {
  const { ask, towns } = helper(), before = await open(), stop = keepOutside(before, AT, ask)
  light(before, '65-strings', 0); light(before, '65-strings', 1); await later(); stop()
  expect(towns.size).toBe(1)
  const after = await open(); expect(ownLights(after.player())).toBe(0)
  expect(await bringBack(after, AT, ask)).toBe(true); expect(ownLights(after.player())).toBe(2); expect(after.player().id).toBe(before.player().id)
})

test('two who share a laptop both come back, and the one who played last sits there', async () => {
  const { ask, towns } = helper(), before = await open(), stop = keepOutside(before, AT, ask)
  light(before, '65-strings', 0); await later(); const first = before.player().id
  before.begin(); light(before, '65-names', 0); light(before, '65-names', 1); await later(); stop()
  expect(towns.size).toBe(2)
  const after = await open(); await bringBack(after, AT, ask)
  expect(after.players().map(ownLights).sort()).toEqual([1, 2]); expect(after.player().id).not.toBe(first); expect(ownLights(after.player())).toBe(2)
})

test('nobody is asked when there are lights here, and without a helper nothing happens', async () => {
  const { ask, asked } = helper(), here = await open(); light(here, '65-strings', 0)
  expect(await bringBack(here, AT, ask)).toBe(false); expect(asked).toEqual([])
  expect(await bringBack(await open(), AT, (async () => { throw new TypeError('nobody there') }) as typeof fetch)).toBe(false)
  expect(await bringBack(await open(), AT, (async () => Response.json(['bm90IGEgdG93bg==', 7])) as typeof fetch)).toBe(false)
  expect(await bringBack(await open(), null)).toBe(false)
})
