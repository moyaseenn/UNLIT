/** Two words on one wall: both laptops end up with the same sign, whoever hears of the other first. */
import { describe, expect, test } from 'vitest'
import { both, sig } from '../../src/game/both'
import { shapeOf, type Shape } from '../../src/world/shape'

const s = (text: string): Shape => shapeOf(text, true)
const says = (x: Shape | null): string[] => (x?.rows ?? []).map(r => r.map(c => c.text).join(''))

describe('two words on one wall', () => {
  test('both hang there, red above blue, and it is the same on both sides', () => {
    const sam = both(s('hi'), s('yo'), 'red')!, mia = both(s('yo'), s('hi'), 'blue')!
    expect(says(sam)).toEqual(['hi', 'yo'])
    expect(sig(sam)).toBe(sig(mia))
    expect(sam.rows[0]![0]!.coat).toBe('red'); expect(sam.rows[1]![0]!.coat).toBe('blue')
  })
  test('the same word hangs there once, without a coat', () => {
    expect(sig(both(s('hello'), s('hello'), 'red'))).toBe(sig(s('hello')))
    expect(sig(both(s('42'), s('42 '), 'blue'))).toBe(sig(s('42')))
  })
  test('hearing it again changes nothing, and one word joins two', () => {
    const two = both(s('hi'), s('yo'), 'red')!
    expect(sig(both(two, s('yo'), 'red'))).toBe(sig(two)); expect(sig(both(s('yo'), two, 'blue'))).toBe(sig(two)); expect(sig(both(two, two, 'blue'))).toBe(sig(two))
  })
  test('two secrets on a roof: everybody has rows of their own, and an empty line stays where it was', () => {
    const a = 'NURA CALLING\n\n"YOU HID MY SHOES"\nNURA CALLING', b = 'NURA CALLING\n\n"YOU SNORE"\nNURA CALLING', sam = both(s(a), s(b), 'red')!, mia = both(s(b), s(a), 'blue')!
    expect(sig(sam)).toBe(sig(mia)); expect(says(sam).map(r => r.trim())).toEqual([...a.split('\n'), ...b.split('\n')])
    expect(sam.rows.every(r => new Set(r.map(c => c.coat)).size === 1)).toBe(true)
    expect(sig(both(sam, s(b), 'red'))).toBe(sig(sam)); expect(sig(both(s(a), mia, 'red'))).toBe(sig(sam))
  })
  test('short words with many lines go side by side', () => {
    const a = 'A\nB\n\nDOG', b = 'E\nF\nG\nCAT', sam = both(s(a), s(b), 'red')!, mia = both(s(b), s(a), 'blue')!
    expect(sig(sam)).toBe(sig(mia)); expect(sam.rows.length).toBe(4); expect(says(sam)[3]).toBe('DOG  CAT')
    expect(sig(both(sam, s(b), 'red'))).toBe(sig(sam))
  })
  test('when both do not fit, both screens keep the same one', () => {
    const a = Array(8).fill('A'.repeat(40)).join('\n'), b = Array(8).fill('B'.repeat(40)).join('\n')
    expect(sig(both(s(a), s(b), 'red'))).toBe(sig(both(s(b), s(a), 'blue')))
  })
  test('numbers that differ are the same one on both sides', () => {
    const a = shapeOf(3, false), b = shapeOf(4, false)
    expect(sig(both(a, b, 'red'))).toBe(sig(both(b, a, 'blue')))
  })
})
