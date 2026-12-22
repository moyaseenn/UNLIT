
// Puts a house into any state, for looking at one moment without playing up to it: prep(id, lights that are on), then finish(id) plays the last light
window.prep = async (id, upto = 4) => {
  const [{ shapeOf }, all, { spots }] = await Promise.all([import('/src/world/shape.ts'), import('/src/content/town/all.ts'), import('/src/world/shot.ts')])
  const g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === id), pl = all.places.get(id), l = w.lot(i), flip = w.island.lots[i].flip
  for (let j = i - 1; j < i + 3; j++) if (j >= 0 && j < w.island.lots.length) w.raiseLot(j)
  g.wake()
  // every house before it is all lit, as in a real game
  for (let j = 0; j < i; j++) { const q = all.places.get(w.island.lots[j].id); if (!q || w.island.lots[j].kind !== 'house' || g.book.mine(q.id) > 4) continue
    ;[...q.floors, q.beacon].forEach((s, n) => g.book.win(q.id, n, shapeOf(String(typeof s.task === 'object' && s.task.checks ? s.task.checks[0].want ?? n + 1 : n + 1), true), '')); if (w.places[j]) { w.light(j, 5, false); g.hang(j) } }
  const steps = [...pl.floors, pl.beacon]
  for (let n = 0; n < Math.min(4, upto); n++) { const t = steps[n].task, want = typeof t === 'object' && t.checks ? t.checks[0].want ?? n + 1 : n + 1; if (n < 3 || upto > 3) g.book.win(id, n, shapeOf(String(want), true), '') }
  w.light(i, Math.min(upto, 4), false); g.hang(i); w.settle()
  const at = spots(Math.min(3, upto), flip).you
  w.put(l.s + at[0], l.y + at[1]); window.lot = i
  { const o = w.places[i].owner, q = spots(Math.min(3, upto), flip).owner; if (o) w.stand(o, l, q[0], q[1], q[2]) } // whoever lives there is where they'd be by now
  return i
}
window.finish = id => { const g = window.game, w = g.world, i = window.lot; w.beacon(i, g.along(i)); void g.doorstep.thanks(i) }

// every house of the island: can the owner get from floor to floor over the real answers, and can we?
window.routes = async () => {
  const { way } = await import('/src/game/ahead.ts'), { spots } = await import('/src/world/shot.ts'), all = await import('/src/content/town/all.ts')
  const g = window.game, w = g.world, out = []
  for (let i = 0; i < w.island.lots.length; i++) {
    const q = w.island.lots[i]; if (q.kind !== 'house' || !all.places.has(q.id)) continue
    await window.prep(q.id, 0)
    const l = w.lot(i), line = [q.id]
    for (let n = 1; n <= 3; n++) {
      await window.prep(q.id, n); w.near.clear()
      const L = w.ground.ledges(l.s, 9), A = spots(n - 1, q.flip), B = spots(n, q.flip), a = A.owner, b = B.owner, sa = A.you, sb = B.you
      const P = (o) => ({ x: l.s + o[0], y: l.y + o[1] })
      const R = w.rides(i), r = way(L, P(a), P(b), R), me = way(L, P(sa), P(sb), R)
      line.push(`${n}: ${r ? r.length : 'NO'}/${me ? me.length : 'NO'}`)
      if ((!r && n < 3) || !me) line.push(JSON.stringify(L.filter(k => k.lit && !k.stone && k.x0 < l.s + 7 && k.x1 > l.s - 7).map(k => [+(k.x0 - l.s).toFixed(1), +(k.x1 - l.s).toFixed(1), +(k.y - l.y).toFixed(1)])))
    }
    out.push(line.join('  ')); await new Promise(r => setTimeout(r, 0))
  }
  return out.join('\n')
}

// floor n - 1 has just been written: the owner goes up. We still stand where we wrote it
window.won = async (id, n) => {
  await window.prep(id, n - 1); const g = window.game, w = g.world, i = window.lot
  const [{ shapeOf }, all] = await Promise.all([import('/src/world/shape.ts'), import('/src/content/town/all.ts')]), t = all.places.get(id).floors[n - 1].task
  g.guide.stop(); for (let k = 0; k < 40; k++) window.tick(1 / 60)
  g.book.win(id, n - 1, shapeOf(String(t.checks?.[0].want ?? n), true), ''); w.light(i, n); g.hang(i); w.settle(); g.doorstep.up(i, n)
}
window.hops = async (id, n) => {
  const { way } = await import('/src/game/ahead.ts'), { spots } = await import('/src/world/shot.ts')
  await window.prep(id, n); const g = window.game, w = g.world, i = window.lot, l = w.lot(i), f = w.island.lots[i].flip
  const a = spots(n - 1, f), b = spots(n, f), L = w.ground.ledges(l.s, 9), R = w.rides(i), P = o => ({ x: l.s + o[0], y: l.y + o[1] }), show = h => h && h.map(q => [+(q.from.x - l.s).toFixed(2), +(q.from.y - l.y).toFixed(2), '->', +(q.to.x - l.s).toFixed(2), +(q.to.y - l.y).toFixed(2)].join(' '))
  return { owner: show(way(L, P(a.owner), P(b.owner), R)), you: show(way(L, P(a.you), P(b.owner), R)), ledges: L.filter(k => (k.lit || k.stone) && k.x0 < l.s + 9 && k.x1 > l.s - 9).map(k => [+(k.x0 - l.s).toFixed(1), +(k.x1 - l.s).toFixed(1), +(k.y - l.y).toFixed(2), k.stone ? 'stone' : k.id].join(' ')) }
}
