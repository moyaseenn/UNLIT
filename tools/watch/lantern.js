/**
 * No lantern ever covers a face or a word of the answer. This runs in the game's page, next to a player (tools/watch/houses.mjs … --with tools/watch/lantern.js), and measures
 * in every picture where all the lanterns hang: ours, the other player's, and the ones of the people who call us. In front of whose face, for how long, and how much of it.
 *   window.heard = { lanterns: [{ house, light, when, whose, on, part, seconds, picture }] }, the worst first. part: how much of the face, or how much of the lantern lies on the answer. picture: the worst moment
 */
(() => {
  const by = new Map(), log = (window.heard = { lanterns: [] })
  let last = 0, asked = null
  const start = () => {
    const ink = window.game?.world?.ink; if (!ink?.before) return setTimeout(start, 200)
    // the picture of the worst moment, taken right after it was drawn
    const draw = ink.render.bind(ink); ink.render = (...a) => { const r = draw(...a); if (asked) { const c = document.createElement('canvas'), from = ink.gl.domElement; c.width = 480; c.height = Math.round((480 * from.height) / from.width); c.getContext('2d').drawImage(from, 0, 0, c.width, c.height); for (const one of asked) one.picture = c.toDataURL('image/jpeg', 0.7); asked = null } return r }
    ink.before.add(look)
  }
  const look = () => {
    const g = window.game, w = g.world, dt = Math.min(0.5, Math.max(0, g.clock - last)); last = g.clock; if (!w.island || g.titling) return
    const eye = w.camera.position, P = (x, y, z) => w.project([x, y, z]), size = (x, y, z) => { const a = P(x, y, z), b = P(x, y + 0.2, z); return Math.abs(a.y - b.y) * 5 }
    const ball = (what, x, y, z, r, tall = r) => { const p = P(x, y, z), k = size(x, y, z); return { what, x: p.x, y: p.y, rx: k * r, ry: k * tall, far: Math.hypot(x - eye.x, y - eye.y, z - eye.z) } }
    const i = w.island.strip.lotAt(w.body.x).i, house = w.island.lots[i]?.id, open = !g.stage.el.classList.contains('away'), climb = open ? w.shot.climb : null
    const when = g.scene ? 'thanks' : !open ? 'street' : w.shot.view === 'house' ? 'the answer' : g.stage.owner.up ? 'they talk' : 'she writes'
    // ---- the lanterns
    const lamps = [], faces = [], k = w.kid, hangs = (what, kid) => { const l = kid.lamp, up = -0.47; lamps.push(ball(what, l[3] + l[1] * up, l[7] + l[5] * up, l[11] + l[9] * up, 0.15, 0.25)) }
    if (k.group.visible) { hangs('our lantern', k); const p = k.group.position; faces.push(ball('our face', p.x, p.y + 1.1, p.z, 0.15)) }
    const other = g.together?.friend; if (other?.kid?.group.visible) { hangs("the friend's lantern", other.kid); const p = other.kid.group.position; faces.push(ball("the friend's face", p.x, p.y + 1.1, p.z, 0.15)) }
    for (let n = i - 1; n <= i + 1; n++) for (const l of w.places[n]?.notes.lamps ?? []) if (l.r > 0 && l.r < 4.5 && l.zone === 63) lamps.push(ball('their lamp', ...l.p, 0.11, 0.18))
    for (const f of w.folk) if (f.mesh.visible && f.middle) { const m = f.middle(); faces.push(ball(f === w.places[i]?.owner ? "the owner's face" : 'a face', m.x, m.y, m.z, f.round * 0.8)) }
    // ---- which of them lie on something
    const note = (whose, on, part) => {
      if (part < 0.12) return
      const key = `${house} ${climb} ${when} ${whose} ${on}`; let one = by.get(key); if (!one) { by.set(key, (one = { house, light: climb === null ? null : climb + 1, when, whose, on, part: 0, seconds: 0, picture: '' })); log.lanterns.push(one) }
      one.seconds += dt; if (part > one.part + 0.08) { one.part = +part.toFixed(2); (asked ??= []).push(one) }
    }
    for (const l of lamps) {
      for (const f of faces) {
        if (l.far > f.far || (l.what === 'our lantern' && f.what === 'our face' && l.far > f.far - 0.1)) continue
        // how much of the face lies under the lantern: nine by nine points
        let n = 0, all = 0; for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) { if (a * a + b * b > 18) continue; all++; const x = f.x + (a / 4.2) * f.rx, y = f.y + (b / 4.2) * f.ry; if (((x - l.x) / l.rx) ** 2 + ((y - l.y) / l.ry) ** 2 < 1) n++ }
        note(l.what, f.what, n / all)
      }
      if (open && w.shot.view === 'house') { const q = w.answers.get(i)?.[climb]?.front; if (q) { const wide = Math.min(q.x1, l.x + l.rx) - Math.max(q.x0, l.x - l.rx), high = Math.min(q.y1, l.y + l.ry) - Math.max(q.y0, l.y - l.ry); if (wide > 0 && high > 0) note(l.what, 'the answer', (wide * high) / (4 * l.rx * l.ry)) } }
    }
    log.lanterns.sort((a, b) => b.seconds * b.part - a.seconds * a.part)
  }
  start()
})()
