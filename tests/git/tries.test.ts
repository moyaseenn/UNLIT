/** What people type besides the answers in the deck. */
import { describe, expect, it } from 'vitest'
import { judge, replyTo } from './play'
import { right, wrong } from './tries'

describe('tries that must not pass', () => {
  it.each(wrong)('%s: %j', async (exercise, lines, says) => {
    const report = await judge(exercise, lines)
    expect(report.ok).toBe(false)
    expect(replyTo(report)).toContain(says)
  })
})

describe('other ways to write a right answer', () => {
  it.each(right)('%s: %j', async (exercise, lines) => {
    const report = await judge(exercise, lines)
    expect(report.checks.filter(check => !check.ok)).toEqual([])
    expect(report.ok).toBe(true)
  })
})
