/**
 * Feet that play the opening by themselves, for the camera of gray.mjs. This
 * runs inside the page. They keep running right like somebody who has never
 * seen the game: up on everything that holds, or (road "low") along the ground.
 */
window.feet = (road = 'high') => {
  const { world: w, input } = window.game, b = w.body, held = new Set()
  const press = (code, on) => { if (on === held.has(code)) return; on ? held.add(code) : held.delete(code); dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code })) }
  const lift = () => w.places.find(p => p?.lift)?.lift
  let part = 'run', since = 0, hop = 0

  /** Is there something ahead worth a jump? */
  const jump = () => {
    if (road === 'low') return false
    const line = !b.on && w.lines.some(l => l.lit && Math.hypot(l.x0 - b.x, l.y0 - b.y - 1.8) < 1.3)
    const step = b.on && w.ground.ledges(b.x, 4).some(l => l.lit && !l.stone && l !== b.on && l.x0 > b.x && l.x0 - b.x < 2.3 && l.y - b.y > 0.5 && l.y - b.y < 2.9)
    const edge = b.on && !b.on.stone && b.on.x1 - b.x < 0.25
    return line || step || edge
  }
  const steps = {
    // along the street and on to the lift
    run() { const l = lift(); if (l && b.on === l.ledge && b.x > (l.ledge.x0 + l.ledge.x1) / 2 - 0.4) return 'ride'; hop = jump() ? 0.3 : hop - 1 / 60; press('ArrowRight', true); press('Space', hop > 0) },
    // up, the moths, and down again
    ride() { if (since > 3 && !window.game.scene && b.on?.stone) return 'stand' },
    // in the dark: look around first
    stand() { if (since > 5) return 'on' },
    on() { if (window.game.busy) return 'write'; press('ArrowRight', true) },
    write() {},
  }
  return {
    get part() { return part },
    /** Decide what to hold for the next moment. */
    step(dt) { since += dt; const next = steps[part](); if (next) { part = next; since = 0; for (const k of [...held]) press(k, false) } input.moved ||= since > 2 },
  }
}
