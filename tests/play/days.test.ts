/** Days by the calendar on the wall: around midnight, on the two nights a year when the clocks change, and with a clock that is wrong. */
import { afterEach, describe, expect, it } from 'vitest'
import { dayOf, pastDay } from '../../src/play/days'
import { dueTonight, newPlayer, visitorAt, win, type Player } from '../../src/play/progress'
import { CITY } from '../../src/play/streets'

const home = process.env.TZ
const inZone = (zone: string) => {
  process.env.TZ = zone
  // Without this check a runner that ignores TZ would pass every test below for the wrong reason.
  const moment = Date.UTC(2026, 6, 4, 9, 41)
  expect(new Date(moment).toLocaleString('en-US')).toBe(new Date(moment).toLocaleString('en-US', { timeZone: zone }))
}
afterEach(() => {
  if (home === undefined) delete process.env.TZ
  else process.env.TZ = home
})

const who = 'd1.0'
const local = (...args: [number, number, number, number?, number?, number?]) => new Date(...args).getTime()
const lit = (now: number): Player => win(newPlayer('p0', 'Mia', {}, { now, who }), { building: '65-strings', light: 'beacon' }, null, { now, who }).player
const isThere = (p: Player, now: number) => visitorAt(p, '65-strings', now) === 'copper'

describe('days', () => {
  it('go up by one at midnight and at no other time', () => {
    for (const zone of ['America/Chicago', 'Europe/Lisbon', 'Africa/Cairo', 'Asia/Kolkata', 'Pacific/Apia', 'Australia/Lord_Howe', 'America/Havana', 'UTC']) {
      inZone(zone)
      const start = local(2026, 0, 1)
      let day = dayOf(start)
      let date = new Date(start).getDate()
      // The first and the last second of every half hour of a year, both clock changes included.
      for (let t = start; t < local(2027, 0, 1); t += 1_800_000) {
        for (const now of [t, t + 1_799_000]) {
          const today = new Date(now).getDate()
          if (today !== date) {
            date = today
            day++
          }
          if (dayOf(now) !== day) expect.fail(`${zone} ${new Date(now).toString()}`)
        }
      }
      expect(day - dayOf(start)).toBe(364)
    }
  }, 60_000)

  it('bring a visitor at midnight of the second day, not 48 hours later', () => {
    inZone('America/Chicago')
    const late = lit(local(2026, 11, 20, 23, 59, 59))
    expect(isThere(late, local(2026, 11, 21, 23, 59, 59) + 999)).toBe(false)
    expect(isThere(late, local(2026, 11, 22))).toBe(true)
    const early = lit(local(2026, 11, 20, 0, 0, 0))
    expect(isThere(early, local(2026, 11, 21, 23, 59, 59))).toBe(false)
    expect(isThere(early, local(2026, 11, 22))).toBe(true)
  })

  it('count the nights the clocks change as one night', () => {
    inZone('America/Chicago')
    // Spring forward: 23:30 on Friday to 0:01 on Sunday, less than 25 hours and still two days on.
    expect(isThere(lit(local(2026, 2, 6, 23, 30)), local(2026, 2, 8, 0, 1))).toBe(true)
    expect(isThere(lit(local(2026, 2, 7, 23, 30)), local(2026, 2, 9, 0, 1))).toBe(true)
    // Fall back: the Sunday has 25 hours, so nearly 49 hours pass before the second midnight.
    const saturday = local(2026, 9, 31, 0, 10)
    const sunday = local(2026, 10, 1, 23, 59)
    expect(sunday - saturday).toBeGreaterThan(2 * 86_400_000)
    expect(isThere(lit(saturday), sunday)).toBe(false)
    expect(isThere(lit(saturday), local(2026, 10, 2, 0, 0, 1))).toBe(true)
    // In Cairo the clocks change at midnight, so one midnight does not exist.
    inZone('Africa/Cairo')
    const before = local(2026, 3, 23, 23, 59)
    expect(new Date(before + 60_000).getHours()).toBe(1)
    expect(isThere(lit(local(2026, 3, 22, 23, 59)), before)).toBe(false)
    expect(isThere(lit(local(2026, 3, 22, 23, 59)), before + 60_000)).toBe(true)
  })

  it('go by the calendar where the player is now', () => {
    inZone('Asia/Tokyo')
    const now = local(2026, 11, 22, 1, 0)
    const p = lit(now)
    inZone('America/Los_Angeles')
    // The same moment was the morning of the 21st here.
    expect(new Date(now).getDate()).toBe(21)
    expect(isThere(p, local(2026, 11, 22, 23, 59))).toBe(false)
    expect(isThere(p, local(2026, 11, 23, 0, 5))).toBe(true)
  })

  it('make nobody wait for a laptop whose clock was wrong', () => {
    inZone('America/Chicago')
    const real = local(2026, 11, 21, 18)
    const future = lit(local(2031, 5, 1))
    // A date years ahead counts as long ago, so the visitor is there now and not in 2031.
    expect(isThere(future, real)).toBe(true)
    const after = win(future, { building: '65-strings', light: 'copper' }, null, { now: real, who }).player
    expect(visitorAt(after, '65-strings', real + 4 * 86_400_000)).toBeNull()
    expect(visitorAt(after, '65-strings', real + 5 * 86_400_000)).toBe('silver')
    // A sibling's laptop that runs an hour fast is still today.
    expect(pastDay(real + 3_600_000, real)).toBe(dayOf(real))
    expect(pastDay(local(2026, 11, 22, 0, 30), local(2026, 11, 21, 23, 30))).toBe(dayOf(real))
    // A clock that fell back to 1970.
    expect(isThere(lit(0), real)).toBe(true)
    expect(dueTonight(lit(0), CITY, real)).toEqual([{ building: '65-strings', light: 'copper' }])
  })
})
