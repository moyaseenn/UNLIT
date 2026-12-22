// Somebody new at the keys: does only what the key over her head says, a quarter of a second late, stops at edges, looks where she lands.
export const T = async (p, n, dt = 1 / 60) => { for (let left = n; left > 0; left -= 20) { await p.evaluate(([k, dt]) => { for (let i = 0; i < k; i++) { window.__t = (window.__t ?? 0) + dt; window.tick(dt) } }, [Math.min(20, left), dt]); await p.waitForTimeout(2) } }
export const eyes = p => p.evaluate(() => { const g = game, w = g.world, b = w.body, i = w.island.strip.lotAt(b.x).i, L = w.lot(i), h = g.hints.list.get('way'), d = g.hints.list.get('door'), hop = g.guide.asked?.hops?.[0], near = w.ground.ledges(b.x, 9).filter(l => l.lit || l.stone), who = g.guide.who
  const holds = d => near.some(l => b.x + d > l.x0 - 0.3 && b.x + d < l.x1 + 0.3 && Math.abs((l.y1 === undefined ? l.y : l.y + (l.y1 - l.y) * Math.max(0, Math.min(1, (b.x + d - l.x0) / (l.x1 - l.x0)))) - b.y) < 0.4), is = h => (h?.on ? h.el.dataset.is : '')
  return { x: b.x, y: b.y - L.y, rx: +(b.x - L.s).toFixed(2), lot: w.island.lots[i].id, on: b.on?.id ?? null, stone: !!b.on?.stone, key: is(h).split('|')[0].split('+').join(' '), door: is(d), scene: g.scene, busy: g.busy, says: g.guide.talk.on ? g.guide.talk.say.text : '', who: who ? { lot: w.island.lots[g.guide.i].id, dx: +(who.along - b.x).toFixed(1), dy: +(who.at.y - b.y).toFixed(1), climbs: g.guide.climbs } : null, to: hop && !hop.waits ? { x0: hop.b.x0, x1: hop.b.x1, y: hop.to.y, from: hop.from.y } : null, right: holds(0.7), left: holds(-0.7), lit: w.level(i) } })
/** until: a function of what they see, true ends it. every(n, e): called after every three pictures */
export async function follow(p, { most = 30, until, every = async () => {} }) {
  let held = { arrow: '', jump: false, down: false }, shown = '', late = 0, up = 0, to = null, aim = 0, none = 0, e, t = 0; const past = []
  const press = async n => { if (n.arrow !== held.arrow) { if (held.arrow) await p.keyboard.up(held.arrow); if (n.arrow) await p.keyboard.down(n.arrow) } if (n.down !== held.down) await p.keyboard[n.down ? 'down' : 'up']('ArrowDown'); if (n.jump !== held.jump) await p.keyboard[n.jump ? 'down' : 'up']('Space'); held = n }
  for (; t < most * 60; t += 3) {
    e = await eyes(p); if (until(e)) break
    if (e.on) {
      if (up <= 0) to = null
      if (e.key === shown) late = 0; else if ((late += 3) > 15) { shown = e.key; late = 0; past.push(`${shown || 'nothing'}@${e.rx},${e.y.toFixed(1)}`); await press({ arrow: shown.includes('→') ? 'ArrowRight' : shown.includes('←') ? 'ArrowLeft' : '', jump: shown.includes('space'), down: shown.includes('↓') }); if (shown.includes('space')) { up = 12; to = e.to } }
      if (!e.key) none += 3
      const d = held.arrow === 'ArrowRight' ? 1 : held.arrow === 'ArrowLeft' ? -1 : 0
      if (d && up <= 0 && e.to && e.to.y > e.to.from - 0.4 && !(d > 0 ? e.right : e.left)) { await press({ ...held, arrow: '' }); shown = '' }
      else if (d && up <= 0 && e.to && e.to.y > e.to.from + 0.4 && e.to.x1 - e.to.x0 < 1 && Math.abs((e.to.x0 + e.to.x1) / 2 - e.x) < 0.4) { await press({ ...held, arrow: '' }); shown = '' }
    } else if (to && (aim += 3) > 6) { aim = 0; await press({ ...held, arrow: e.x < to.x0 + 0.1 ? 'ArrowRight' : e.x > to.x1 - 0.1 ? 'ArrowLeft' : '' }) }
    if (up > 0 && (up -= 3) <= 0) { await press({ ...held, jump: false, down: false }); shown = '' }
    await T(p, 3); await every(t, e)
  }
  await press({ arrow: '', jump: false, down: false }); return { e, seconds: +(t / 60).toFixed(1), none: +(none / 60).toFixed(1), past, ok: t < most * 60 }
}
