/** When is an answer right? The rules at the top of compare.ts, one by one. */
import { expect, test } from 'vitest'
import { sameScreen, sameValue } from '../../src/engine/python/compare'

test('decimals may be off by noise, whole numbers may not', () => {
  expect(sameValue(0.1 + 0.2, 0.3)).toBe(true)
  expect(sameValue(2_000_000.5, 2_000_001.5)).toBe(true)    // a millionth of the size
  expect(sameValue(2.51, 2.5)).toBe(false)
  expect(sameValue(3, 4)).toBe(false)
  expect(sameValue(10_000_001, 10_000_000)).toBe(false)
  expect(sameValue(3.0000000001, 3)).toBe(true)
})

test('other values match exactly', () => {
  expect(sameValue('Hi', 'hi')).toBe(false)
  expect(sameValue('3', 3)).toBe(false)
  expect(sameValue(true, 1)).toBe(false)
  expect(sameValue(null, false)).toBe(false)
  expect(sameValue(undefined, null)).toBe(false)
})

test('lists and dicts are compared item by item', () => {
  expect(sameValue([1, [0.1 + 0.2]], [1, [0.3]])).toBe(true)
  expect(sameValue([1, 2], [2, 1])).toBe(false)
  expect(sameValue([1], [1, 2])).toBe(false)
  expect(sameValue({ b: 1, a: [2] }, { a: [2], b: 1 })).toBe(true)
  expect(sameValue({ a: 1 }, { a: 1, b: 2 })).toBe(false)
  expect(sameValue([], {})).toBe(false)
  expect(sameValue({ toString: 1 }, { valueOf: 1 })).toBe(false)
})

test('the screen forgives what nobody can see', () => {
  expect(sameScreen('a  \nb\n\n', 'a\nb')).toBe(true)
  expect(sameScreen(' a', 'a')).toBe(false)
  expect(sameScreen('a\n\nb', 'a\nb')).toBe(false)
  expect(sameScreen('A', 'a')).toBe(false)
})

test('a printed decimal is forgiven its noise, not the way it was written', () => {
  expect(sameScreen('sum 0.30000000000000004', 'sum 0.3')).toBe(true)
  expect(sameScreen('3.50', '3.5')).toBe(false)
  expect(sameScreen('4.0', '4')).toBe(false)
  expect(sameScreen('0.31', '0.3')).toBe(false)
  expect(sameScreen('1.0000000000000002e-05', '1e-05')).toBe(true)
})
