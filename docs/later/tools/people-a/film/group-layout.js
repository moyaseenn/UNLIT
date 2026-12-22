(async () => {
  const g = game, w = g.world, i = w.island.lots.findIndex(l => l.id === '65-strings'), l = w.lot(i); g.busy = true; w.hush = -1
  const THREE = await import('/node_modules/.vite/deps/three.js').catch(() => null)
  const v = q => { const e = w.now.eye.clone(); e.set(...w.out(l, ...q)); return e }, front = (() => { const a = v([0, 0, 1]), z = v([0, 0, 0]); return Math.atan2(a.x - z.x, a.z - z.z) })()
  if (!window.grouped) {
    window.grouped = true; for (let n = Math.max(0, i - 2); n <= i + 2; n++) { for (let t = 0; t < 100 && !w.places[n]; t++) { w.raiseLot(n); tick(1 / 60); await new Promise(r => setTimeout(r, 30)) } if (w.places[n]) { if (n === i) w.light(n, 5, false); else w.douse(n) } } w.settle?.()
    for (const f of [...w.folk]) w.goodbye(f); for (const p of w.places) if (p) p.extras.length = 0
    // the ten and Lale, from their own numbers: exactly the people of the town, without their houses
    window.who = {}; const { numberOf } = await import('/src/world/life/town/somebody.ts'), LOOK = { '65-strings': ['old', 'headscarf', 'glasses'], '65-names': ['round', 'cap', 'moustache'], '65-variables': ['broad', 'short', 'toolbelt'], '65-first': ['small', 'bun', 'apron'], '65-booleans': ['tall', 'hat', 'book'], '65-conditions': ['child', 'cap', 'cat'], '65-sequences': ['broad', 'headscarf', 'apron'], '65-loops': ['old', 'bald', 'beard'], '65-functions': ['tall', 'short', 'toolbelt'], '65-types': ['round', 'hat', 'glasses'] }
    for (const [id, [build, head, extra]] of Object.entries(LOOK)) { const n = w.island.lots.findIndex(q => q.id === id); who[id] = w.person({ build, head, extra }, numberOf(id, n)); who[id].zone = i }
    const site = w.island.lots.findIndex(q => q.kind === 'site'); who.lale = w.person({ build: 'child', head: 'cap', extra: 'bag' }, 11 + site * 3); who.lale.zone = i
    // the street people
    const { pier } = await import('/src/world/islands/pier.ts'), P = (set, n) => { const e = pier[set].people[n], f = w.person(e.look, e.seed, e.colours, e.holds); f.zone = i; return f }
    who.lift = P('pier-5', 0); who.teal = P('pier-5', 1); who.buns = P('pier-5', 2); who.drum = P('pier-4', 0); who.box = P('pier-4', 1); who.fiddle = P('pier-4', 2); who.bald = P('pier-4', 7); who.turban = P('pier-2', 2); who.braid = P('pier-2', 3)
    // the friend
    const { Friend } = await import('/src/game/friend.ts'), f = new Friend(w); f.wear('blue'); f.show(true); f.place = x => ({ x, turn: false }); g.together.friend = f; window.now = { f, t: 0, spot: [0, 0, 1, 0] }; g.each(dt => { now.t += dt; f.hear(now.t, now.spot, now.deep); f.update(dt, now.t, false, null, null) })
    // both of them stand in the front row, further out than they walk
    const push = v([0, 0, .95]).sub(v([0, 0, 0])); for (const k of [w.kid, f.kid]) { const was = k.update.bind(k); k.update = (...a) => { k.group.position.add(push); if (window.sees) k.reacts.listen(window.sees); was(...a) } }
    for (const k of [w.kid, f.kid]) { Object.defineProperty(k, 'upright', { get: () => k.$up ?? true, set() {} }); Object.defineProperty(k, 'aside', { get: () => k.$back ?? false, set() {} }) }
  }
  // the plank they stand on, on crates
  const HIGH = .46, { Kit, Notes } = await import('/src/world/kit.ts'), { Pen, Sink, wedges } = await import('/src/world/pen.ts'), { PAT } = await import('/src/world/palette.ts'), { ZONES } = await import('/src/render/shaders.ts')
  if (!window.bench) {
    const notes = new Notes(), sink = new Sink(), p = new Pen(sink), k = new Kit(p, notes, 5), paint = w.paint ? (p.paint = new Sink(true)) : null, marks = w.paint ? (p.marks = new Sink(true)) : null; p.repaint = !!w.paint
    const o = w.out(l, 0, 0, 0); p.free(o[0], o[1], o[2], Math.atan2(-l.tz, l.tx)); p.zone = ZONES - 1; p.casts = true; window.bench = { zone: p.zone }
    for (const [a, z] of [[-5.1, -.02], [.02, 5.1]]) { p.ink('wood', PAT.plankH, 'wood'); p.box(a, HIGH - .06, 1.48, z, HIGH, 2.0); for (let x = a + .4; x < z; x += (z - a - .8) / 3) k.crate(x, 1.74, .48, 0, .06 * Math.sin(x * 9)) }
    
    const M = w.kid.body.mesh.constructor; for (const [s, mat, order] of [[sink, w.solid, 0], [paint, w.paint?.solid, 0], [marks, w.paint?.marks, 3]]) { const q = s?.count && mat ? wedges(s, 1, !order)[0] : undefined; if (!q) continue; const m = new M(q, mat); m.renderOrder = order; w.scene.add(m) }
  }
  const F = 2.55, B = 1.75, eye = v([0, 2.75, 13.4]); w.stand(who.drum, l, 0, -50, 0)
  // who: [x, height, out, turned, pose, looks at: nobody = into the camera]
  const row = { bald: [-3.95, 0, F, .3, 'idle'], '65-conditions': [-3.12, 0, F + .05, .15, 'cheer'], '65-first': [-2.32, 0, F, .2, 'wave'], '65-strings': [-1.44, 0, F, .3, 'idle'], lift: [1.45, 0, F, -.2, 'idle'], buns: [2.3, 0, F + .05, -.15, 'wave'], fiddle: [3.15, 0, F, -.3, 'work'], braid: [4.0, 0, F, -.3, 'dance'],
    box: [-4.68, HIGH, B, .3, 'work'], '65-booleans': [-3.88, HIGH, B, .2, 'think'], '65-sequences': [-3.08, HIGH, B, .1, 'idle'], '65-names': [-2.28, HIGH, B, .12, 'wave'], '65-variables': [-1.48, HIGH, B, .1, 'idle'], lale: [0, HIGH, B, .05, 'idle'], '65-functions': [1.48, HIGH, B, -.15, 'idle'], '65-loops': [2.28, HIGH, B, -.1, 'cheer'], '65-types': [3.08, HIGH, B, -.2, 'idle'], teal: [3.86, HIGH, B, -.45, 'talk', '65-types'], turban: [4.68, HIGH, B, -.3, 'wave'] }
  for (const [k, [x, y, z, turn, pose]] of Object.entries(row)) { const f = who[k]; if (!f) continue; f.zone = i; w.stand(f, l, x, y, z); f.yaw = front + turn; f.pose = pose }
  tick(1 / 30); for (const [k, q] of Object.entries(row)) who[k].look = q[5] ? who[q[5]].middle().clone() : eye
  window.sees = eye.toArray(); w.shows = window.sees
  w.go({ k: 'walk' }, .001); w.put(l.s - .46); w.body.face = -1; now.spot = [l.s + .46, l.y, 1, 0]; now.deep = .9
  w.go({ k: 'still', pose: { eye, look: v([0, 1.92, 1.7]), fov: 26.2 } }, .001)
  for (let t = 0; t < 120 && Object.keys({ ...row }).some(k => who[k] && !(who[k].self?.there ?? true)); t++) { tick(1 / 30); await new Promise(r => setTimeout(r, 120)) }
  for (let k = 0; k < 60; k++) tick(1 / 30)
  return { shots: [0, ...Array(11).fill(20)], say: { there: Object.entries(who).filter(([, f]) => f && !(f.self?.there ?? true)).map(q => q[0]), none: Object.keys(who).filter(k => !who[k]), size: [document.querySelector('canvas').width, document.querySelector('canvas').height], kid: w.kid.group.position.toArray().map(q => +q.toFixed(2)), out: w.out(l, -.48, 0, 1.6).map(q => +q.toFixed(2)), i } }
})()
