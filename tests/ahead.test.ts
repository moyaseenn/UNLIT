/** The way up that whoever lives in a house shows us, and the keys we get for it (src/game/ahead.ts). */
import { describe, expect, it } from 'vitest'
import { places } from '../src/content/town/all'
import { away, press, way, whole, type Hop, type Ride, type Told } from '../src/game/ahead'
import { Body, type Ground, type Keys, type Ledge } from '../src/move/body'
import { boardOf, CLIMBS, HIGH, LOW, PERCH, ROOF, spanOf, type Climb } from '../src/world/lot'
import { layout, shapeOf } from '../src/world/shape'
import { spots } from '../src/world/shot'

const street: Ledge = { id: 'street', x0: -20, x1: 20, y: 0, lit: true, stone: true }
const roof: Ledge = { id: 't1', x0: -9, x1: -2, y: 3.6, lit: true }
const lift = (y: number): Ledge => ({ id: 'a1.0', x0: -1.2, x1: 1.2, y, lit: true })

describe('the way over a hoist', () => {
  for (const y of [0.9, 2.2, 3.6]) it(`starts at the bottom, wherever it hangs right now (${y} m up)`, () => {
    const ledge = lift(y), ride: Ride = { ledge, y0: 0.9, y1: 3.6 }, hops = way([street, roof, ledge], { x: 6, y: 0 }, { x: -4, y: 3.6 }, [ride])!
    expect(hops.map(h => h.b.id)).toEqual(['a1.0', 't1'])
    expect(hops[0]!.to.y).toBeCloseTo(0.9); expect(hops[1]!.from.y).toBeCloseTo(3.6); expect(away(hops[0])).toBe(y > 1)
  })
  it('has nothing to wait for once you stand on it', () => {
    const ledge = lift(2), hops = way([street, roof, ledge], { x: 0, y: 2 }, { x: -4, y: 3.6 }, [{ ledge, y0: 0.9, y1: 3.6 }])!
    expect(hops).toHaveLength(1); expect(hops[0]!.on).toBe(ledge); expect(away(hops[0])).toBe(false)
  })
})

/** What holds in front of a house while its light number `floor` has just been lit, and where its owner waits then. In the house's own metres. top: so far the other one of us has lit it already */
interface Climbs { ledges: Ledge[]; rides: Ride[]; end: { x: number; y: number }; says: string }
function house(id: string, floor: number, flip: number, top = floor): Climbs | null {
  const p = places.get(id)!, ledges: Ledge[] = [{ id: 'street', x0: -6.5, x1: 6.5, y: 0, stone: true, lit: true }], rides: Ride[] = [], says: string[] = []
  ;[LOW, HIGH, ROOF, PERCH].slice(0, top + 1).forEach((s, n) => { const q = spanOf(s, flip); ledges.push({ id: `t${n}`, x0: q.x0, x1: q.x1, y: q.y, lit: true }) })
  // the letters of the lights before still hang there, because somebody may fall all the way down
  for (let n = 0; n <= Math.min(top, p.floors.length - 1); n++) {
    const f = p.floors[n], t = f?.task, B = boardOf(n as Climb, flip), checks = typeof t === 'object' && 'checks' in t ? t.checks : undefined
    // any word will do: then there is a plank from one end to the other
    if (typeof t === 'object' && 'any' in t && t.any) { says.push('any word'); ledges.push({ id: `a${n}.top`, x0: B.x0, x1: B.x1, y: (B.from.y + B.to.y) / 2, lit: true }); continue }
    const want = checks?.[0]?.want ?? (f && 'ride' in f && f.ride ? 3 : n > floor ? n + 1 : undefined); if (want === undefined) return null
    says.push(JSON.stringify(want))
    for (const q of layout(shapeOf(want, typeof want === 'string'), B)) {
      if (q.cell.off || q.cell.text === ' ') continue
      const l: Ledge = { id: `a${n}.${q.row}.${q.col}`, x0: q.x, x1: q.x + q.w, y: q.y, lit: true }; ledges.push(l); if (q.ride) rides.push({ ledge: l, y0: q.y, y1: q.ride.y })
    }
  }
  const s = spots(Math.min(3, floor + 1) as Climb, flip); return { ledges, rides, end: { x: s.owner[0], y: s.owner[1] }, says: says.join(', ') }
}
/** the houses on the first ten evenings, and which way round they stand */
const TEN = { '65-strings': 1, '65-names': 1, '65-variables': -1, '65-first': 1, '65-booleans': -1, '65-conditions': 1, '65-sequences': -1, '65-loops': 1, '65-functions': -1, '65-types': 1 }
/** her toes hold her this far past the end of something (move/body.ts) */
const TOES = 0.32

describe('the key over her head', () => {
  it('knows a way from every place in front of every house where somebody can stand', () => {
    const bad: string[] = []; let n = 0
    for (const [id, p] of places) for (const flip of [1, -1]) for (let floor = 0; floor < Math.min(CLIMBS, p.floors.length); floor++) {
      const q = house(id, floor, flip); if (!q) continue
      for (const [k, l] of q.ledges.entries()) if (id in TEN ? flip === TEN[id as keyof typeof TEN] : k % 9 === floor) for (const x of l.stone ? [-6.4, -3, 0, 3, 6.4] : [l.x0 - TOES + 0.001, (l.x0 + l.x1) / 2, l.x1 + TOES - 0.001]) {
        // as the game asks, which knows what she stands on, and as anybody asks who only sees where her feet are
        const hops = way(q.ledges, { x, y: l.y, on: l }, q.end, q.rides), blind = way(q.ledges, { x, y: l.y }, q.end, q.rides); n++
        if (!hops || !blind) bad.push(`${id} ${floor} ${flip}: ${l.id} at ${x.toFixed(2)}, ${l.y.toFixed(2)}, ${q.says}`)
      }
    }
    expect(n).toBeGreaterThan(3000); expect(bad.slice(0, 12)).toEqual([])
  }, 60e3)

  // Somebody new does what the key says and nothing else, a quarter of a second late. From everywhere they get up to the owner.
  for (const [id, flip] of Object.entries(TEN)) for (const top of [undefined, 3]) for (const board of [false, true]) it(`brings somebody new up to the owner of ${id}, whatever they stand on${top ? ', also when the other one of us has lit it all' : ''}${board ? ', with what the board says' : ''}`, () => {
    const bad: string[] = []; let n = 0
    for (let floor = 0; floor < 3; floor++) {
      const q = house(id, floor, flip, top); if (!q) continue
      for (const l of q.ledges.filter(l => l.id !== `t${floor}`)) for (let x = l.x0 + 0.05; x < l.x1; x += l.stone ? 1.3 : 0.5) { const tap = n++ % 2 ? 0.35 : 0.1, why = follow(q, x, l, tap, board); if (why) bad.push(`light ${floor}, ${tap} s, from ${l.id} at ${x.toFixed(2)}, ${l.y.toFixed(2)}: ${why}, ${q.says}`) }
    }
    expect(n).toBeGreaterThan(8); expect(bad.slice(0, 6)).toEqual([])
  }, 60e3)
})

const NONE: Keys = { left: false, right: false, up: false, down: false, jump: false }
/**
 * Follows the key over her head until she stands where the owner is, the way somebody new does it: a quarter of a second late, stops at an edge instead of running over it,
 * and looks where she's going to land. tap: how long the space bar is down. board: they read the board, which says a whole jump from the start (whole), and not the next key. What went wrong, or ''
 */
function follow(q: Climbs, x: number, on: Ledge, tap: number, board = false): string {
  for (const r of q.rides) r.ledge.y = r.y0
  const ground: Ground = { ledges: (s, r) => q.ledges.filter(l => l.x0 < s + r && l.x1 > s - r), ropes: () => [], lines: () => [], min: -6.4, max: 6.4 }, b = new Body(), dt = 1 / 60
  b.put(x, on.y); let keys: Keys = NONE, late = 0, shown = '', up = 0, aim = 0, to: Ledge | null = null, hops: Hop[] | null = null, last: Ledge | null = null, asked = -1, told: Told = { keys: [], hop: null }; const past: string[] = []
  const holds = (x: number): boolean => q.ledges.some(l => x > l.x0 - 0.3 && x < l.x1 + 0.3 && Math.abs(l.y - b.y) < 0.4)
  for (let t = 0; t < 30; t += dt) {
    for (const r of q.rides) r.ledge.y = Math.max(r.y0, Math.min(r.y1, r.ledge.y + (b.on === r.ledge ? 1.6 : -1.6) * dt))
    if (b.on) {
      if (b.on !== last || t - asked > 0.2) { last = b.on; asked = t; hops = way(q.ledges, { x: b.x, y: b.y, on: b.on }, q.end, q.rides); if (!hops) return `no way from ${b.on.id} at ${b.x.toFixed(2)}` } // as guide.ts asks
      if (!hops!.length) return ''
      const h = hops![0]!; told = whole(hops!, b, press(h, b), told); const seen = (board ? told.keys : press(h, b)).join(' '), jump = board ? told.hop! : h; if (up <= 0) to = null
      if (seen === shown) late = 0; else if ((late += dt) > 0.25) {
        shown = seen; late = 0; past.push(`${shown || 'waits'}@${b.x.toFixed(1)},${b.y.toFixed(1)}`); keys = { ...NONE, left: /[←⇠]/.test(shown), right: /[→⇢]/.test(shown), down: shown.includes('↓'), jump: shown.includes('space') && !/[⇠⇢]/.test(shown) } // (to the edge first, and there the next key says it once more)
        if (keys.jump) { up = tap; to = jump.b }
      }
      const dir = keys.right ? 1 : keys.left ? -1 : 0
      if (dir && up <= 0 && h.to.y > h.from.y + 0.4 && h.b.x1 - h.b.x0 < 1 && Math.abs((h.b.x0 + h.b.x1) / 2 - b.x) < 0.4) { keys = { ...keys, left: false, right: false }; shown = '' } // right under it: they stop
      if (board && dir && up <= 0 && /[⇠⇢]/.test(shown) && !holds(b.x + dir * 0.5)) { keys = { ...keys, jump: true }; up = tap; to = jump.b } // to the edge, and there they jump
      else if (dir && up <= 0 && h.to.y > h.from.y - 0.4 && !holds(b.x + dir * 0.7) && !(board && /[⇠⇢]/.test(shown))) { keys = { ...keys, left: false, right: false }; shown = '' } // the edge: they stop
    } else if (to && (aim += dt) > 0.1) { aim = 0; const l = b.x < to.x0 + 0.1, r = b.x > to.x1 - 0.1; keys = { ...keys, right: l, left: r } }
    if (up > 0 && (up -= dt) <= 0) { keys = { ...keys, jump: false, down: false }; shown = '' }
    b.move(dt, keys, ground)
  }
  return `never got there, ${past.slice(-8).join(' ')}`
}
