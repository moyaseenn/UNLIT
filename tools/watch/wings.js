/**
 * Does a moth lie on a face, a word or our flame? Runs in the game's page beside whoever plays
 * (tools/watch/houses.mjs … --with tools/watch/wings.js) and looks ten times a second. A wing that isn't wide open covers about a third of the moth's span.
 * What it saw: window.heard = { looked: how often, covered: { 'her face': how often, … }, worst: [{ what, house, by }] }
 */
{
  const seen = (window.heard = { looked: 0, moths: 0, great: 0, covered: {}, worst: [] })
  const see = () => {
    const g = window.game, w = g?.world; if (!w?.moths?.own || !w.island) return
    const eye = w.camera.position, from = p => Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z), dots = q => w.ink.height / 2 / Math.tan((w.camera.fov * Math.PI) / 360) / q
    const at = p => ({ ...w.project([p.x, p.y, p.z]), far: from(p) }), up = (p, y) => ({ x: p.x, y: p.y + y, z: p.z })
    const small = [...w.moths.own, ...[...w.moths.street.values()].flat()], great = (w.raid?.all ?? []).filter(m => m.size > 0.05 && m.y > -100 && m.task !== 'scout'), all = [...small, ...great].filter(m => m.size > 0)
    const other = g.together?.friend, places = []
    const face = (name, p, tall) => places.push({ name, r: 0.1 + tall * 0.025, ...at(up(p, tall * 0.86)) })
    face('her face', w.kid.group.position, 1.25); if (other?.at) face('the other face', other.kid.group.position, 1.25)
    for (const f of w.folk) if (f.mesh.visible) face('a face in the street', f.at, f.tall)
    places.push({ name: 'the flame', r: 0.09, ...at(w.glim?.light ?? w.kid.light) })
    const here = w.island.strip.lotAt(w.body.x).i
    for (let i = here - 1; i <= here + 1; i++) for (const n of w.places[i]?.notes.words ?? []) if (!n.up) { const wide = Math.min((w.ink.glyphs.width(n.text, n.face) * n.size) / (n.face === 'sign' ? 0.62 : 0.7), n.fit ?? 99); places.push({ name: 'a word', text: n.text, r: n.size * 0.4, half: wide / 2, ...at({ x: n.at[0], y: n.at[1] + n.size * 0.5, z: n.at[2] }) }) }
    seen.looked++; seen.moths += small.length; seen.great += great.length
    const hit = new Set()
    for (const m of all) {
      const q = at(m); if (q.far < 0.3) continue
      q.far += m.deep ?? 0 // it's drawn that much further away (behind() in src/world/life/moth/fly.ts)
      for (const p of places) {
        if (q.far > p.far + 0.05 || p.far > 30) continue
        const k = dots(p.far), dx = Math.max(0, Math.abs(q.x - p.x) - (p.half ?? 0) * k), by = p.r * k + m.size * 0.3 * dots(q.far) - Math.hypot(dx, q.y - p.y)
        if (by > 0 && q.x > 0 && q.x < w.ink.width) { hit.add(p.name); seen.worst.push({ what: p.name, text: p.text, house: w.island.lots[here]?.id, by: +(by / k).toFixed(3), great: great.includes(m), t: +w.clock.toFixed(1) }); if (seen.worst.length > 60) { seen.worst.sort((a, b) => b.by - a.by); seen.worst.length = 30 } }
      }
    }
    for (const h of hit) seen.covered[h] = (seen.covered[h] ?? 0) + 1
  }
  setInterval(see, 100)
}
