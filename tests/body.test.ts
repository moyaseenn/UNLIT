import { describe, expect, it } from 'vitest'
import { Body, FEEL, topAt, type Ground, type Keys, type Ledge, type Line, type Motion, type Rope } from '../src/move/body'
import { farthest } from '../src/move/reach'
import { layout, shapeOf } from '../src/world/shape'

const none: Keys = { left: false, right: false, up: false, down: false, jump: false }

function place(ledges: Ledge[], ropes: Rope[] = [], lines: Line[] = []): Ground {
  return { ledges: () => ledges, ropes: () => ropes, lines: () => lines, min: -100, max: 100 }
}

const street: Ledge = { id: 'street', x0: -50, x1: 50, y: 0, stone: true, lit: true }

function run(body: Body, ground: Ground, seconds: number, keys: (t: number) => Partial<Keys>, fps = 60): Motion[] {
  const all: Motion[] = []
  for (let i = 0; i < Math.round(seconds * fps); i++) all.push(...body.move(1 / fps, { ...none, ...keys(i / fps) }, ground))
  return all
}

const standing = (x = 0, y = 0): Body => {
  const b = new Body()
  b.put(x, y + 0.01)
  return b
}

describe('light is solid', () => {
  it('a lit plank holds, a dark one lets you through', () => {
    const plank: Ledge = { id: 'p', x0: -2, x1: 2, y: 3, lit: true }
    const lit = standing(0, 5)
    run(lit, place([street, plank]), 1.5, () => ({}))
    expect(lit.y).toBe(3)

    plank.lit = false
    const dark = standing(0, 5)
    const seen = run(dark, place([street, plank]), 1.5, () => ({}))
    expect(dark.y).toBe(0)
    expect(seen.filter(m => m.k === 'through')).toHaveLength(1)
  })

  it('down and space lets go of the whole row she stands on, and once she has landed it holds again', () => {
    const row: Ledge[] = [0, 1, 2, 3].map(k => ({ id: `r${k}`, x0: k * 0.43 - 0.86, x1: k * 0.43 - 0.45, y: 8.4, lit: true })), low: Ledge = { id: 'low', x0: -3, x1: 3, y: 7.2, lit: true }
    for (const tap of [0.05, 0.35]) {
      const b = standing(-0.2, 8.4), g = place([street, low, ...row]); run(b, g, 0.2, () => ({})); expect(b.on?.id).toMatch(/^r/)
      run(b, g, 0.8, t => ({ down: t < tap, jump: t < tap })); expect(b.on?.id).toBe('low')
      run(b, g, 1.2, t => ({ jump: t < 0.4 })); expect(b.on?.id).toMatch(/^r/)
    }
  })

  it('down and space on a letter lets her through, however short the press', () => {
    for (const long of [0.02, 0.1, 0.4, 1.2]) {
      const plank: Ledge = { id: 'p', x0: -2, x1: 2, y: 3, lit: true }, b = standing(0, 3), g = place([street, plank])
      run(b, g, 0.3, () => ({})); expect(b.on?.id).toBe('p')
      run(b, g, 1.5, t => ({ down: t < 1, jump: t > 0.1 && t < 0.1 + long })); expect(b.y, `${long} s`).toBe(0)
    }
  })

  it('a plank that goes dark drops you', () => {
    const plank: Ledge = { id: 'p', x0: -2, x1: 2, y: 3, lit: true }
    const b = standing(0, 3.2)
    const g = place([street, plank])
    run(b, g, 0.5, () => ({}))
    expect(b.on?.id).toBe('p')
    plank.lit = false
    const seen = run(b, g, 1, () => ({}))
    expect(seen.some(m => m.k === 'dropped')).toBe(true)
    expect(b.y).toBe(0)
  })
})

describe('feel', () => {
  it('jumps as high as the world is built for, at any frame rate', () => {
    for (const fps of [24, 30, 60, 144]) {
      const b = standing()
      const g = place([street])
      run(b, g, 0.2, () => ({}), fps)
      let top = 0
      for (let i = 0; i < fps; i++) {
        b.move(1 / fps, { ...none, jump: true }, g)
        top = Math.max(top, b.y)
      }
      expect(top, `${fps} fps`).toBeGreaterThan(FEEL.jump - 0.03)
      expect(top, `${fps} fps`).toBeLessThan(FEEL.jump + 0.03)
    }
  })

  it('a tap is a small jump', () => {
    const b = standing()
    const g = place([street])
    run(b, g, 0.2, () => ({}))
    let top = 0
    for (let i = 0; i < 60; i++) {
      b.move(1 / 60, { ...none, jump: i < 4 }, g)
      top = Math.max(top, b.y)
    }
    expect(top).toBeLessThan(1.9)
    expect(top).toBeGreaterThan(1.5)
  })

  // The shortest tap there is: down and up again before the next picture. On a slow computer that's any tap.
  it('a tap between two pictures jumps as high as any other tap, and the second one of two counts too', () => {
    for (const fps of [20, 30, 60]) {
      const b = standing(), g = place([street])
      run(b, g, 0.2, () => ({}), fps)
      let top = 0
      const seen = [...b.move(1 / fps, { ...none, jump: true, anew: true }, g)]
      for (let i = 0; i < fps; i++) { seen.push(...b.move(1 / fps, none, g)); top = Math.max(top, b.y) }
      expect(top, `${fps} fps`).toBeGreaterThan(1.5)
      // it was down the whole time, as far as anybody could see, but it was pressed twice
      b.move(1 / fps, { ...none, jump: true, anew: true }, g); run(b, g, 1, () => ({ jump: true }), fps); expect(b.on).not.toBeNull()
      expect(b.move(1 / fps, { ...none, jump: true, anew: true }, g).map(m => m.k)).toContain('jump')
    }
  })

  it('moves in the very first picture after a key', () => {
    for (const fps of [30, 60, 120]) for (const dir of [1, -1] as const) {
      const b = standing(), g = place([street])
      run(b, g, 0.2, () => ({}), fps); const from = b.drawn()
      b.move(1 / fps, { ...none, right: dir > 0, left: dir < 0 }, g)
      expect((b.drawn().x - from.x) * dir, `${fps} fps`).toBeGreaterThan(fps > 60 ? 0.008 : 0.017); expect(b.face).toBe(dir)
      const c = standing(); run(c, g, 0.2, () => ({}), fps); c.move(1 / fps, { ...none, jump: true }, g)
      expect(c.drawn().y, `${fps} fps`).toBeGreaterThan(fps > 60 ? 0.06 : 0.17)
    }
  })

  it('takes the speed of a lift along, and is drawn exactly on it at any frame rate', () => {
    for (const fps of [30, 60, 144]) {
      const lift: Ledge = { id: 'lift', x0: -2, x1: 2, y: 0, lit: true }, b = standing(), g = place([lift])
      const ride = (n: number, keys: Partial<Keys>): number => { let most = -9; for (let i = 0; i < n; i++) { lift.y += 3.7 / fps; b.move(1 / fps, { ...none, ...keys }, g); if (b.on) expect(b.drawn().y, `${fps} fps`).toBeCloseTo(lift.y, 6); most = Math.max(most, b.y - lift.y) } return most }
      run(b, g, 0.2, () => ({}), fps); ride(fps, {})
      expect(ride(Math.round(fps * 0.5), { jump: true }), `${fps} fps`).toBeGreaterThan(FEEL.jump - 0.15) // as high above the lift as above the street
    }
  })

  it('goes up an edge and a kerb without a jump in the picture', () => {
    const crate: Ledge = { id: 'crate', x0: 1.2, x1: 4, y: 2.95, lit: true }, kerb: Ledge = { id: 'kerb', x0: 3, x1: 9, y: 0.3, lit: true }
    for (const [name, ledge, keys] of [['edge', crate, { right: true, jump: true }], ['kerb', kerb, { right: true }]] as const) {
      const b = standing(), g = place([street, ledge]); run(b, g, 0.2, () => ({}))
      let was = b.drawn().y, fast = 0, stood = false
      for (let i = 0; i < 90; i++) { b.move(1 / 60, stood ? none : { ...none, ...keys }, g); const y = b.drawn().y; stood ||= b.on === ledge; if (stood) fast = Math.max(fast, Math.abs(y - was) * 60); was = y }
      expect(stood, name).toBe(true); expect(fast, name).toBeLessThan(17) // metres a second: never faster than a jump
      expect(b.drawn().y, name).toBeCloseTo(topAt(ledge, b.x), 2)
    }
  })

  it('an awning throws you as high as it says', () => {
    const cloth: Ledge = { id: 'c', x0: -2, x1: 2, y: 2, lit: true, bounce: 4 }, b = standing(0, 3), g = place([street, cloth])
    let top = 0; for (let i = 0; i < 90; i++) { const seen = b.move(1 / 60, { ...none, jump: i > 20 }, g); if (seen.some(m => m.k === 'bounce')) top = 0; top = Math.max(top, b.y) }
    expect(top).toBeGreaterThan(5.95); expect(top).toBeLessThan(6.05)
  })

  it('crosses at least the gap the world promises', () => {
    const a: Ledge = { id: 'a', x0: -20, x1: 0, y: 0, stone: true, lit: true }
    const b2: Ledge = { id: 'b', x0: farthest(0), x1: 20, y: 0, stone: true, lit: true }
    const b = standing(-6)
    run(b, place([a, b2]), 2, t => ({ right: true, jump: b.x > -0.3 && t > 0.2 }))
    expect(b.on?.id).toBe('b')
  })

  it('forgives a jump pressed just after the edge and just before landing', () => {
    const cliff: Ledge = { id: 'c', x0: -20, x1: 0, y: 5, stone: true, lit: true }
    const b = standing(-3, 5)
    let left = 0
    let jumped = false
    const g = place([cliff, street])
    for (let i = 0; i < 90 && !jumped; i++) {
      if (!b.on && b.x > 0) left += 1 / 60
      const seen = b.move(1 / 60, { ...none, right: true, jump: left > 0.05 }, g)
      jumped = seen.some(m => m.k === 'jump')
    }
    expect(jumped).toBe(true)
    expect(b.y).toBeGreaterThan(4.8)
  })

  it('walks up and down stairs without leaving them', () => {
    const stairs: Ledge = { id: 's', x0: 0, x1: 6, y: 0, y1: 3, stone: true, lit: true }
    const up: Ledge = { id: 'u', x0: 6, x1: 20, y: 3, stone: true, lit: true }
    const low: Ledge = { id: 'l', x0: -20, x1: 0, y: 0, stone: true, lit: true }
    const b = standing(-2)
    const g = place([low, stairs, up])
    run(b, g, 0.1, () => ({}))
    const there = run(b, g, 2, () => ({ right: true }))
    expect(b.y).toBe(3)
    expect(there.filter(m => m.k === 'land')).toHaveLength(0)
    const back = run(b, g, 3, () => ({ left: true }))
    expect(b.y).toBe(0)
    expect(back.filter(m => m.k === 'land')).toHaveLength(0)
  })

  it('climbs a rope onto the ledge at its top', () => {
    const upper: Ledge = { id: 'u', x0: -2, x1: 2, y: 6, lit: true }
    const rope: Rope = { id: 'r', x: 0, y0: 0, y1: 6, lit: true }
    const b = standing(0.2)
    const g = place([street, upper], [rope])
    run(b, g, 0.1, () => ({}))
    run(b, g, 1.6, () => ({ up: true }))
    expect(b.on?.id).toBe('u')
  })

  it('rides a line to its end', () => {
    const far: Ledge = { id: 'far', x0: 28, x1: 40, y: -6, lit: true, stone: true }
    const line: Line = { id: 'z', x0: 0, y0: 4, x1: 30, y1: -3, lit: true }
    const b = standing(0, 2)
    const g = place([far], [], [line])
    b.hook(line)
    run(b, g, 4, () => ({}))
    expect(b.on?.id).toBe('far')
  })

  it('comes back after falling out of the world', () => {
    const small: Ledge = { id: 's', x0: -3, x1: 3, y: 0, stone: true, lit: true }
    const b = standing()
    const g = place([small])
    run(b, g, 0.2, () => ({}))
    const seen = run(b, g, 5, t => ({ right: t < 1 }))
    expect(seen.some(m => m.k === 'lost')).toBe(true)
    expect(b.y).toBeGreaterThan(-20)
  })
})

describe('nobody stands in the air', () => {
  // one boot is on it as long as her middle is no more than a hand beyond the edge
  const HAND = 0.121, plank: Ledge = { id: 'p', x0: -2, x1: 2, y: 3, lit: true }
  it('stops with her toes at an edge when no key is pressed, and the picture of her never jumps', () => {
    for (let long = 0.1; long < 0.5; long += 0.02) {
      const b = standing(0, 3), g = place([street, plank]); run(b, g, 0.2, () => ({}))
      let was = b.drawn().x
      for (let i = 0; i < 90; i++) { b.move(1 / 60, { ...none, right: i / 60 < long }, g); const x = b.drawn().x; expect(Math.abs(x - was), `${long.toFixed(2)} s`).toBeLessThan((FEEL.speed + 0.5) / 60); was = x }
      if (b.y > 0) expect(b.x, `${long.toFixed(2)} s`).toBeLessThanOrEqual(2 + HAND); else expect(b.y).toBe(0)
    }
  })
  it('is pulled on to what only just catches her', () => {
    for (const x of [2.15, 2.31, -2.15, -2.31]) { const b = standing(x, 4), g = place([street, plank]); run(b, g, 1.5, () => ({})); expect(b.y).toBe(3); expect(Math.abs(b.x)).toBeLessThanOrEqual(2 + HAND) }
    const b = standing(2.4, 4); run(b, place([street, plank]), 1.5, () => ({})); expect(b.y).toBe(0)
  })
  it('runs over the gaps between letters, and never comes to rest in one', () => {
    const row: Ledge[] = [0, 1, 2, 3, 4].map(k => ({ id: `l${k}`, x0: k * 1.1, x1: k * 1.1 + 0.5, y: 2, lit: true }))
    for (let long = 0.1; long < 0.7; long += 0.03) {
      const b = standing(0.25, 2), g = place([street, ...row]); run(b, g, 0.2, () => ({})); run(b, g, 1.5, t => ({ right: t < long }))
      if (b.y > 1) expect(row.some(l => b.x > l.x0 - HAND && b.x < l.x1 + HAND), `${long.toFixed(2)} s, at ${b.x.toFixed(2)}`).toBe(true); else expect(b.x).toBeGreaterThan(4.9)
    }
  })
})

describe('an answer can really be climbed', () => {
  // Not the arithmetic this time: a very simple player presses the keys.
  const board = { from: { x0: 0, x1: 3, y: 0 }, to: { x0: 8, x1: 11, y: 4.2 }, x0: 0.5, x1: 10.5 }
  const goals: [string, unknown, boolean][] = [
    ['one word', 'HELLO', true],
    ['two letters', 'GO', true],
    ['two lines', 'EAST\nWEST', true],
    ['four lines', 'a\nbb\nccc\ndddd', true],
    ['posts', [3, 1, 2, 5, 4], false],
    ['two posts', [5, 4], false],
    ['words', ['tea', 'salt', 'rope'], false],
    ['a grid', [[1, 2, 3], [4, 5, 6], [7, 8, 9]], false],
    ['pairs', { tea: 3, salt: 9 }, false],
  ]
  for (const [name, value, printed] of goals) {
    it(name, () => {
      const blocks = layout(shapeOf(value as never, printed), board)
      const ledges: Ledge[] = [
        { id: 'from', x0: board.from.x0, x1: board.from.x1, y: board.from.y, lit: true, stone: true },
        { id: 'to', x0: board.to.x0, x1: board.to.x1, y: board.to.y, lit: true },
        ...blocks.filter(b => !b.cell.off && b.cell.text !== ' ').map((b, i) => ({ id: `b${i}`, x0: b.x, x1: b.x + b.w, y: b.y, lit: true })),
      ]
      // Search over simple button presses: hold a direction, press jump at once or after a beat.
      const g = place(ledges)
      const start = standing(1.5)
      run(start, g, 0.1, () => ({}))
      type Spot = { x: number; id: string }
      const seen = new Set<string>(['from'])
      const queue: Spot[] = [-1, 0, 1].map(d => ({ x: 1.5 + d, id: 'from' }))
      while (queue.length && !seen.has('to')) {
        const at = queue.shift()!
        const ledge = ledges.find(l => l.id === at.id)!
        for (const from of [ledge.x0 + 0.1, (ledge.x0 + ledge.x1) / 2, ledge.x1 - 0.1]) {
          for (const dir of [-1, 0, 1]) {
            for (const wait of [0, 0.25]) {
              const b = standing(from, ledge.y)
              run(b, g, 0.05, () => ({}))
              run(b, g, 1.1, t => ({ jump: t < 0.5, right: dir > 0 && t >= wait && !(b.on && t > 0.3), left: dir < 0 && t >= wait && !(b.on && t > 0.3) }))
              if (b.on && !seen.has(b.on.id)) {
                seen.add(b.on.id)
                queue.push({ x: b.x, id: b.on.id })
              }
            }
          }
        }
      }
      expect(seen.has('to')).toBe(true)
    })
  }
})

describe('low things are walked up, high things are not', () => {
  const floor = (y: number): Ledge => ({ id: 'lift', x0: 3, x1: 6, y, lit: true })
  it('runs on to the floor of a lift without a jump', () => {
    const b = standing()
    run(b, place([street, floor(0.16)]), 0.75, () => ({ right: true }))
    expect(b.on?.id).toBe('lift')
    expect(b.y).toBe(0.16)
  })
  it('stays on the street in front of a crate', () => {
    const b = standing()
    run(b, place([street, floor(0.8)]), 0.75, () => ({ right: true }))
    expect(b.on?.id).toBe('street')
  })
  it('walks through a low thing that is dark', () => {
    const b = standing()
    run(b, place([street, { ...floor(0.16), lit: false }]), 0.75, () => ({ right: true }))
    expect(b.on?.id).toBe('street')
  })
})
