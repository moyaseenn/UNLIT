/** One number that isn't one made the whole code box black with red letters (Mo, 33). None of them may ever get to the graphics card again. */
import { expect, it } from 'vitest'
import { Sane } from '../../src/render/sane.ts'

const lamp = (x: number, y: number, z: number, w: number) => ({ x, y, z, w })

it.each([['nothing at all', NaN], ['without an end', Infinity], ['below everything', -Infinity], ['too big for the card', 1e19], ['too big once it is multiplied with itself', 1e13]])('a number %s never gets through', (_, broken) => {
  const all = { uLamp: { value: [lamp(1, 2, 3, 4), lamp(5, 6, 7, 8)] }, uTown: { value: 0.7 }, uFlame: { value: lamp(1, 1, 1, 1) }, uPass: { value: new Float32Array([1, 2, 3]) } }, sane = new Sane()
  expect(sane.look(all)).toBe(false)
  all.uLamp.value[1]!.y = broken; all.uTown.value = broken; all.uFlame.value.w = broken; all.uPass.value[1] = broken
  expect(sane.look(all)).toBe(true)
  // each of them keeps the last good one it had
  expect(all.uLamp.value).toEqual([lamp(1, 2, 3, 4), lamp(5, 6, 7, 8)]); expect(all.uTown.value).toBe(0.7); expect(all.uFlame.value).toEqual(lamp(1, 1, 1, 1)); expect([...all.uPass.value]).toEqual([1, 2, 3])
  expect(sane.look(all)).toBe(false)
})

it('puts a lamp out that never had a good number', () => {
  const all = { uLamp: { value: [lamp(NaN, 0, 0, 1)] } }, sane = new Sane()
  expect(sane.look(all)).toBe(true)
  expect(Object.values(all.uLamp.value[0]!).every(Number.isFinite)).toBe(true)
  expect(all.uLamp.value[0]!.y).toBeLessThan(-900)
})
