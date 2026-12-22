import sys
p='/Users/yaseenmo/Developer/unlit-try/live/smooth/tests/body.test.ts'
s=open(p).read()
def sub(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{s.count(a)} times: '+a[:90])
    s=s.replace(a,b)
sub("""      expect(top, `${fps} fps`).toBeGreaterThan(FEEL.jump - 0.12)
      expect(top, `${fps} fps`).toBeLessThan(FEEL.jump + 0.05)
""","""      expect(top, `${fps} fps`).toBeGreaterThan(FEEL.jump - 0.03)
      expect(top, `${fps} fps`).toBeLessThan(FEEL.jump + 0.03)
""")
sub("""    expect(top).toBeLessThan(1.4)
    expect(top).toBeGreaterThan(0.5)
  })
""","""    expect(top).toBeLessThan(1.9)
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
      expect((b.drawn().x - from.x) * dir, `${fps} fps`).toBeGreaterThan(fps > 60 ? 0 : 0.015); expect(b.face).toBe(dir)
      const c = standing(); run(c, g, 0.2, () => ({}), fps); c.move(1 / fps, { ...none, jump: true }, g)
      if (fps <= 60) expect(c.drawn().y, `${fps} fps`).toBeGreaterThan(0.1)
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
      for (let i = 0; i < 90; i++) { b.move(1 / 60, { ...none, ...keys }, g); const y = b.drawn().y; if (b.on === ledge) stood = true; if (stood || !b.on) fast = Math.max(fast, name === 'kerb' || stood ? Math.abs(y - was) * 60 : 0); was = y; if (stood && i > 70) break }
      expect(stood, name).toBe(true); expect(fast, name).toBeLessThan(17) // metres a second: never faster than a jump
      expect(b.drawn().y, name).toBeCloseTo(topAt(ledge, b.x), 2)
    }
  })

  it('an awning throws you as high as it says', () => {
    const cloth: Ledge = { id: 'c', x0: -2, x1: 2, y: 2, lit: true, bounce: 4 }, b = standing(0, 3), g = place([street, cloth])
    let top = 0; for (let i = 0; i < 90; i++) { const seen = b.move(1 / 60, { ...none, jump: i > 20 }, g); if (seen.some(m => m.k === 'bounce')) top = 0; top = Math.max(top, b.y) }
    expect(top).toBeGreaterThan(5.95); expect(top).toBeLessThan(6.05)
  })
""")
sub("import { Body, FEEL, type Ground, type Keys, type Ledge, type Line, type Motion, type Rope } from '../src/move/body'","import { Body, FEEL, topAt, type Ground, type Keys, type Ledge, type Line, type Motion, type Rope } from '../src/move/body'")
open(p,'w').write(s); print('ok')
