/**
 * Runs inside the page, next to the game. It writes down every sound that is asked for and, on its own, everything that
 * can be seen to happen, each with the picture it happened in. tools/watch/ears.mjs lays the two lists side by side.
 *   window.heard = { calls: [{ t, frame, play, options }], seen: [{ t, frame, what, more }], cues: everything, with seconds, to play it again }
 */
(() => {
  const log = (window.heard = { calls: [], seen: [], flows: [], cues: [] })
  let frame = 0
  // in a film (tools/watch/talkie.mjs) time goes by in pictures
  const t = () => (window.film ? (window.film.on ? Math.round((window.film.n / 60) * 1e5) / 100 : -1000) : Math.round(performance.now() * 10) / 10)
  const see = (what, more = '') => log.seen.push({ t: t(), frame, what, more: String(more).slice(0, 60) })

  const start = () => {
    const g = window.game, w = g.world, st = g.stage
    window.sound.tap = c => {
      log.cues.push({ at: t() / 1000, ...c })
      if (c.weather) return
      if (c.flow) { const l = log.flows[log.flows.length - 1]; if (l?.flow === c.flow && frame - l.to <= 1) { l.to = frame; l.top = Math.max(l.top, c.options.speed) } else log.flows.push({ t: t(), flow: c.flow, from: frame, to: frame, top: c.options.speed }); return }
      log.calls.push({ t: t(), frame, ...c })
    }

    // ---- the street, looked at before and after every picture
    const lamps = new Map(), was = { on: null, cast: null, lifts: new Map(), birds: new Map(), y: 0 }
    const step = g.step.bind(g)
    g.step = dt => {
      frame++; was.on = w.body.on; const vy = w.body.vy, mine = w.kid.boots?.map(b => b.at[1]), stood = [...(w.kid.stands ?? [])]
      step(dt)
      const b = w.body, i = w.island?.strip.lotAt(b.x).i ?? 0
      if (!was.on && b.on) see('comes down', `${b.on.id} ${(-vy).toFixed(1)} m/s`)
      if (was.on && !b.on && b.vy > 5) see('jumps')
      if (mine && was.on && b.on) w.kid.boots.forEach((q, s) => { if (!stood[s] && w.kid.stands[s]) see('a boot touches', `${s ? 'left' : 'right'}, ${Math.abs(b.vx).toFixed(1)} m/s, from ${mine[s].toFixed(3)} to ${q.at[1].toFixed(3)} m`) })
      for (let j = Math.max(0, i - 3); j <= i + 3; j++) for (const l of w.places[j]?.notes.lamps ?? []) { const on = w.past(l.zone, l.p) > 0; if (on && lamps.get(l) === false) see('a lamp comes on', `place ${j}`); lamps.set(l, on) }
      if (w.cast && w.cast !== was.cast) see('the pole goes up'); was.cast = w.cast
      for (const p of w.places) {
        if (p?.lift && p.group.visible) { const goes = Math.abs(p.lift.v) > 0.05, q = was.lifts.get(p); if (q !== undefined && q !== goes) see(goes ? 'a lift starts' : 'a lift stops', p.lift.y.toFixed(1)); was.lifts.set(p, goes) }
        if (p?.gulls && p.group.visible) for (const b of p.gulls.birds) { const q = was.birds.get(b) ?? {}; if (q.state && q.state !== b.state && b.state === 'air') see('a gull leaves', b.at.distanceTo(w.kid.group.position).toFixed(0) + ' m'); if (b.state === 'air' && b.amp > 0.3 && q.state === 'air' && Math.floor(b.phase - 0.1) !== Math.floor(q.phase - 0.1)) see('a wing comes down', b.at.distanceTo(w.kid.group.position).toFixed(0) + ' m'); was.birds.set(b, { state: b.state, phase: b.phase }) }
      }
    }

    // ---- the flame, and which line it reads
    const f = st.flame
    for (const name of ['go', 'send', 'burst']) { const old = f[name].bind(f); f[name] = (...a) => { see(`the flame: ${name}`, a.slice(0, 1).join()); return old(...a) } }

    // ---- everything on the coding screen that comes, goes or changes its look
    const label = el => { const c = el.className?.baseVal ?? el.className ?? ''; return `${el.tagName.toLowerCase()}${c ? '.' + String(c).trim().split(/\s+/)[0] : ''}` }
    const place = el => { let e = el; while (e && e.parentElement && e.parentElement !== st.el && e.parentElement !== document.body) e = e.parentElement; return e ? label(e) : '' }
    new MutationObserver(list => {
      const said = new Set()
      for (const m of list) {
        const el = m.target.nodeType === 1 ? m.target : m.target.parentElement; if (!el) continue
        const text = el.closest('.cm-content') ? 'the code on the sign' : null
        let what = null
        if (text) what = m.type === 'attributes' ? null : text
        else if (m.type === 'childList' && m.addedNodes.length) { const n = [...m.addedNodes].find(n => n.nodeType === 1); if (n) what = `new: ${label(n)} in ${place(el)}` }
        else if (m.type === 'attributes' && m.attributeName === 'hidden') what = `${el.hidden ? 'goes' : 'comes'}: ${label(el)}`
        else if (m.type === 'attributes' && m.attributeName === 'class') { const now = new Set(String(el.className?.baseVal ?? el.className).split(/\s+/)), before = new Set(String(m.oldValue ?? '').split(/\s+/)), more = [...now].filter(c => c && !before.has(c)), less = [...before].filter(c => c && !now.has(c)); if (more.length || less.length) what = `${label(el)}${more.map(c => ' +' + c).join('')}${less.map(c => ' -' + c).join('')}` }
        if (what && !said.has(what)) { said.add(what); see(what, what.startsWith('comes: div.say') ? el.textContent : '') }
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeOldValue: true, attributeFilter: ['class', 'hidden'] })
  }
  const soon = setInterval(() => { if (window.ready && window.game?.stage && window.sound) { clearInterval(soon); start() } }, 5)
})()
