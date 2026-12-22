import { describe, expect, it } from 'vitest'
import { guess, ladder, Pace, strength, type Rung } from '../src/render/pace'

const LADDER = ladder(1)

/** A computer: so strong next to an M6, so many dots, a screen with so many pictures a second. It plays and says what was set when. */
function run(o: { strong: number; dots: number; seconds: number; fps?: number; start?: number; dpr?: number; tells?: boolean; title?: number; moves?: (t: number) => { ground?: boolean; still?: boolean; work?: number; odd?: boolean }; slows?: boolean }) {
  const beat = 1000 / (o.fps ?? 60), set: { t: number; rung: number }[] = []; const all = ladder(o.dpr ?? 1); let now: Rung = all[0]!, t = 0, late = 0, count = 0
  const p = new Pace(r => { now = r; set.push({ t, rung: all.indexOf(r) }) }, all, o.start ?? guess('', o.dots, all))
  while (t < o.seconds) {
    const m = o.moves?.(t) ?? {}, full = (now.price * 2.9 * o.dots) / 1e6 / o.strong, idle = o.slows && full < beat * 0.5 ? 1.8 : 1 // a card with little to do slows down
    const card = full * idle, work = m.work ?? 4, need = Math.max(card, work), gap = Math.max(p.every, Math.ceil(need / beat - 0.02)) * beat
    t += gap / 1000; count++; if (gap > Math.max(beat, 16.6) * 1.2 && t > (o.title ?? 2)) late++
    p.tick({ dt: gap / 1000, work, card: o.tells === false ? null : count % 4 ? null : card, ground: m.ground ?? true, still: m.still ?? false, early: t < (o.title ?? 2), odd: !!m.odd })
  }
  return { set, rung: p.rung, late, every: p.every, last: set[set.length - 1]!.t }
}

describe('how finely it draws', { timeout: 60_000 }, () => { // (hours of play in a few seconds, and this Mac is often full)
  it('finds what fits while the title is up, and then leaves it', () => {
    for (const strong of [0.08, 0.11, 0.2, 0.35, 0.6, 1, 2]) {
      const r = run({ strong, dots: 1.05e6, seconds: 60, title: 3 }), cost = (LADDER[r.rung]!.price * 2.9 * 1.05) / strong
      expect(cost, `${strong}`).toBeLessThan(strong < 0.09 ? 15 : 14.4); if (r.rung < LADDER.length - 1) expect((LADDER[r.rung + 1]!.price * 2.9 * 1.05) / strong, `${strong} could do more`).toBeGreaterThan(8)
      expect(r.late, `${strong}`).toBeLessThan(6); expect(r.set.filter(s => s.t > 3).length, `${strong} changes while playing`).toBeLessThan(5)
    }
  })
  it('does the same by the clock where the card says nothing', () => {
    const r = run({ strong: 0.15, dots: 1.05e6, seconds: 60, title: 3, tells: false, start: 6 }); expect((LADDER[r.rung]!.price * 2.9 * 1.05) / 0.15).toBeLessThan(16.7); expect(r.late).toBeLessThan(40)
  })
  it("doesn't take a house going up, or work of our own, for a slow card", () => {
    const r = run({ strong: 1, dots: 1.05e6, seconds: 40, start: 7, moves: t => (t % 1 < 0.35 ? { work: 70, odd: true } : {}) }); expect(r.set.length).toBe(1)
    const q = run({ strong: 1, dots: 1.05e6, seconds: 40, start: 7, tells: false, moves: t => (t % 1 < 0.35 ? { work: 70, odd: true } : {}) }); expect(q.set.length).toBe(1)
  })
  it('never gets finer while she runs, and never changes in the air', () => {
    const r = run({ strong: 1, dots: 1.05e6, seconds: 60, title: 0, start: 2, moves: t => ({ still: t > 30, ground: true }) }); expect(r.set.filter(s => s.t > 0 && s.t < 30)).toEqual([]); expect(r.rung).toBeGreaterThan(5)
    const a = run({ strong: 0.6, dots: 1.05e6, seconds: 4, title: 0, start: 7, moves: t => ({ ground: t > 2 }) }); expect(a.set[1]!.t).toBeGreaterThan(1.9)
  })
  it('doesn\'t go up and down for ever between two rungs', () => {
    for (const strong of [0.24, 0.5, 0.9]) expect(run({ strong, dots: 1.05e6, seconds: 240, title: 3, slows: true, moves: t => ({ still: t % 10 > 5 }) }).set.filter(s => s.t > 20).length, `${strong}`).toBeLessThan(9)
  })
  it('gives a fast screen an even 60 when 120 is too much, and 120 when it can', () => {
    const mac = run({ strong: 1, dots: 5.1e6, seconds: 20, fps: 120, dpr: 2 }); expect(mac.every).toBe(2); expect(ladder(2)[mac.rung]!.level).toBe(3); expect(mac.late).toBeLessThan(6)
    expect(run({ strong: 4, dots: 5.1e6, seconds: 20, fps: 120, dpr: 2 }).every).toBe(1)
  })
  it('guesses from the name of the card', () => {
    const uhd = 'ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)', xe = 'ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x00009A49) Direct3D11 vs_5_0 ps_5_0, D3D11)', amd = 'ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)'
    expect(strength(uhd)).toBeLessThan(strength(xe)); expect(strength(amd)).toBe(strength(xe)); expect(guess(uhd, 1.05e6, LADDER)).toBe(1); expect(guess(uhd, 2.07e6, LADDER)).toBe(0); expect(guess(xe, 2.07e6, LADDER)).toBeGreaterThan(1)
    expect(guess('ANGLE (Apple, ANGLE Metal Renderer: Apple M6, Unspecified Version)', 1.05e6, LADDER)).toBeGreaterThan(5)
  })
})
