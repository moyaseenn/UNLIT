/**
 * Somebody who plays by themselves, for the watcher. Runs inside the page and only
 * presses keys, like a person would. `road` is how they play:
 *   high   up on everything that holds, the way the street wants to be run
 *   low    along the ground
 *   any other number: a restless child, who runs, turns round, hops, stands about; the same number plays the same way again
 */
window.hands = (road = 'high') => {
  const g = window.game, w = g.world, b = w.body, held = new Set()
  const press = (code, on) => { if (on === held.has(code)) return; on ? held.add(code) : held.delete(code); dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code })) }
  const only = (...codes) => { for (const c of ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'Space']) press(c, codes.includes(c)) }
  const lift = () => w.places.find(p => p?.lift)?.lift
  let r = +road || 1; const dice = () => ((r = (r * 48271) % 2147483647) / 2147483647)
  let t = 0, hop = 0, mood = 'right', until = 0, up = false

  const worthAJump = () => {
    if (road === 'low') return false
    const line = !b.on && w.lines.some(l => l.lit && Math.hypot(l.x0 - b.x, l.y0 - b.y - 1.8) < 1.3)
    const step = b.on && w.ground.ledges(b.x, 4).some(l => l.lit && !l.stone && l !== b.on && l.x0 > b.x && l.x0 - b.x < 2.3 && l.y - b.y > 0.5 && l.y - b.y < 2.9)
    return line || step || (b.on && !b.on.stone && b.on.x1 - b.x < 0.25)
  }
  return {
    /** Decide what to hold for the next moment. */
    step(dt) {
      t += dt; hop -= dt
      if (g.busy) { only(); return }
      const l = lift(), riding = l && b.on === l.ledge && b.x > (l.ledge.x0 + l.ledge.x1) / 2 - 0.4
      if (riding && l.order !== 'down') { up = true; only(); return }
      if (up && g.scene) { only(); return }
      if (up && !g.scene) { if (!until) until = t + 4; if (t < until) { only(); return } } // stand in the dark for a moment, like anybody would
      if (+road) {
        if (t > until) { const d = dice(); mood = d < 0.62 ? 'right' : d < 0.76 ? 'left' : d < 0.88 ? 'stand' : 'down'; until = t + 0.25 + dice() * (mood === 'right' ? 1.8 : 0.7) }
        if (dice() < 0.02 && hop < -0.1) hop = 0.05 + dice() * 0.35
        only(...(mood === 'right' ? ['ArrowRight'] : mood === 'left' ? ['ArrowLeft'] : mood === 'down' ? ['ArrowDown', 'Space'] : []), ...(hop > 0 ? ['Space'] : []))
        return
      }
      if (hop < 0 && worthAJump()) hop = 0.3
      only('ArrowRight', ...(hop > 0 ? ['Space'] : []))
    },
    drop() { only() },
  }
}
