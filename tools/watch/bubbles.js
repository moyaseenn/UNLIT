/**
 * Runs inside the page, next to the game (tools/watch/bubbles.mjs puts it there). In every picture it looks at the paper people's words are on:
 * how far its tip is from the mouth of whoever is talking, in metres, and what it lies on, in dots. It measures by itself, from the bones of the
 * people, the lamps, the code and the page, and doesn't ask the part of the game that looks for the place.
 *   window.heard = { papers: [{ house, light, who, text, tip, edge, letter, on: { what: { dots, seconds } }, line: {…} }] }
 */
(() => {
  const by = new Map(), log = (window.heard = { papers: [] }), V = { x: 0, y: 0, z: 0 }
  const seen = el => { if (!el || el.hidden) return false; const c = getComputedStyle(el); return c.visibility !== 'hidden' && c.display !== 'none' && Number(c.opacity) > 0.3 }
  const rect = el => { const r = el.getBoundingClientRect(); return { x0: r.left, y0: r.top, x1: r.right, y1: r.bottom } }
  const both = (a, b) => { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return w > 1.5 && h > 1.5 ? w * h : 0 }
  let last = 0
  const look = () => {
    const g = window.game, w = g.world, st = g.stage, q = document.querySelector('.says')?.showing?.(), dt = Math.min(0.5, g.clock - last); last = g.clock
    if (!q || !q.up || !q.open || !w?.island) return
    const P = (x, y, z) => w.project([x, y, z]), dots = (x, y, z) => { const a = P(x, y, z), b = P(x, y + 0.2, z); return Math.abs(a.y - b.y) * 5 } // dots in a metre there
    const i = w.island.strip.lotAt(w.body.x).i, open = !st.el.classList.contains('away'), at = `${w.island.lots[i]?.id} ${open ? (w.shot.climb ?? '?') : 'street'}`, key = `${at} ${q.voice} ${q.text}`
    let one = by.get(key); if (!one) { by.set(key, (one = { house: w.island.lots[i]?.id, light: open ? w.shot.climb : null, who: q.voice, text: q.text, tip: 0, far: 0, edge: 1e9, letter: 0, seconds: 0, on: {}, line: {} })); log.papers.push(one) }
    one.seconds += dt; one.letter = parseFloat(getComputedStyle(document.querySelector('.says .say:not([hidden]) p')).fontSize)
    one.edge = Math.min(one.edge, q.x0, q.y0, innerWidth - q.x1, innerHeight - q.y1)
    // ---- whose mouth?
    const talks = q.voice === 'owner' ? (open ? w.places[i]?.owner : g.guide?.talk?.on) : null
    let mouth = null, metre = 1
    if (q.voice === 'glim') { const v = w.glim.mouth(w.kid.group.position.clone()); mouth = P(v.x, v.y, v.z); metre = dots(v.x, v.y, v.z) }
    else if (talks?.mouth) { const v = talks.mouth(); mouth = P(v.x, v.y, v.z); metre = dots(v.x, v.y, v.z) }
    if (mouth && mouth.x > 0 && mouth.x < innerWidth && mouth.y > 0 && mouth.y < innerHeight) one.tip = Math.max(one.tip, Math.hypot(q.tip.x - mouth.x, q.tip.y - mouth.y) / metre)
    // how far the paper itself is away, in letters
    if (mouth) one.far = Math.max(one.far, Math.hypot(Math.max(q.x0 - mouth.x, 0, mouth.x - q.x1), Math.max(q.y0 - mouth.y, 0, mouth.y - q.y1)) / one.letter)
    // ---- what must stay free
    const list = [], round = (x, y, z, r) => { const p = P(x, y, z), k = dots(x, y, z) * r; return { x0: p.x - k, y0: p.y - k, x1: p.x + k, y1: p.y + k } }
    for (const f of w.folk) if (f.mesh.visible && f.middle) { const m = f.middle(); list.push([f === talks ? 'own face' : 'a face', round(m.x, m.y, m.z, f.round)]) }
    if (w.kid.group.visible) { const k = w.kid.group.position; list.push(['our face', round(k.x, k.y + 1.12, k.z, 0.17)]); const l = w.kid.lamp, up = -0.5; list.push(['our lantern', round(l[3] + l[1] * up, l[7] + l[5] * up, l[11] + l[9] * up, 0.15)]) }
    for (let n = i - 1; n <= i + 1; n++) {
      const notes = w.places[n]?.notes; if (!notes) continue
      for (const h of notes.halos) list.push(['a lamp', round(...h.p, 0.14 * h.size)])
      for (const c of notes.clear ?? []) { const p = c.map(v => P(...v)), x = p.map(v => v.x), y = p.map(v => v.y); list.push(['a word or a lamp of the house', { x0: Math.min(...x), y0: Math.min(...y), x1: Math.max(...x), y1: Math.max(...y) }]) }
    }
    for (let n = 0; n < 4; n++) { const f = w.answers.get(i)?.[n]?.front; if (f) list.push(['an answer on the house', f]) }
    for (const l of w.sign?.lamps ?? []) list.push(['a lamp of the sign', round(...l.p, 0.06)])
    if (open) {
      const e = st.editor, code = st.el.querySelector('.cm-scroller')?.getBoundingClientRect(), hauled = (w.easel?.up ?? 1) > 0.05
      if (!hauled) e.code.split('\n').forEach((t, n) => { const b = t.trim() ? e.box(n + 1) : null; if (b && code && b.y1 > code.top && b.y0 < code.bottom) list.push([`line ${n + 1}`, b]) })
      for (const el of st.el.querySelectorAll('.slip, .machine, .scrap, .answer, .ticket, .nights > .night, .wire > *')) if (seen(el) && el.getBoundingClientRect().width > 4) list.push([String(el.className?.baseVal ?? el.className ?? el.tagName).split(' ')[0] || el.tagName.toLowerCase(), rect(el)])
      if (st.flame.shown && q.voice !== 'glim') { const v = w.glim.mouth(w.kid.group.position.clone()); list.push(['Glim', round(v.x, v.y, v.z, 0.08)]) }
    }
    for (const el of document.querySelectorAll('.keys button, .hint.on')) if (seen(el)) list.push(['a key', rect(el)])
    for (const [what, r] of list) {
      const n = both(q, r); if (n) { const o = (one.on[what] ??= { dots: 0, seconds: 0 }); o.dots = Math.max(o.dots, Math.round(n)); o.seconds += dt }
      // and the tail, but for its last bit, which ends at the face it belongs to
      if (what !== 'own face' && what !== 'night') { // (the boards of the nights hang in front of it)
        const k = q.line.slice(2, -1).filter(p => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1).length; if (k) { const o = (one.line[what] ??= { steps: 0, seconds: 0 }); o.steps = Math.max(o.steps, k); o.seconds += dt } }
    }
  }
  const start = () => { const b = window.game?.world?.ink?.before; if (b) b.add(look); else setTimeout(start, 200) }
  start()
})()
