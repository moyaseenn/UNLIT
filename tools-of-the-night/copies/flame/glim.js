/** Looks over Glim's shoulder while the houses are played (tools/watch/houses.mjs --with .cache/glim.js --calm): small pictures of every way it goes, and everything that breaks one of the rules. */
(() => {
  const heard = (window.heard = { shots: [], wrong: [], count: {} })
  const small = document.createElement('canvas'), c2 = small.getContext('2d'); small.width = 512; small.height = 288
  const big = document.createElement('canvas'), c3 = big.getContext('2d')
  let errand = null, was = null, lastShot = null, told = new Map(), t0 = 0, ruler = !!window.ruler
  const floor = g => { const id = new URL(location.href).searchParams.get('at'); return Math.min(4, (id ? g.book.level(id) : 0)) + 1 }
  const shoot = (g, why) => {
    const gl = document.querySelector('canvas'), W = innerWidth, H = innerHeight, k = small.width / W; small.height = Math.round(H * k)
    for (const c of document.querySelectorAll('canvas')) { const r = c.getBoundingClientRect(); if (r.width > 200) c2.drawImage(c, r.left * k, r.top * k, r.width * k, r.height * k) }
    c2.font = `${11}px sans-serif`; const papers = []
    for (const el of document.querySelectorAll('.stage .say, .stage .slip, .stage .machine, .stage .scrap, .stage .answer, .stage .ticket, .stage .guess')) { const s = getComputedStyle(el); if (el.hidden || s.visibility === 'hidden' || s.display === 'none' || +s.opacity < 0.3 || el.closest('.away')) continue; const r = el.getBoundingClientRect(); if (r.width < 6) continue; papers.push([r, (el.textContent || '').slice(0, 40)]); c2.fillStyle = 'rgba(255,245,200,.55)'; c2.fillRect(r.left * k, r.top * k, r.width * k, r.height * k); c2.fillStyle = '#112'; c2.fillText((el.textContent || '').slice(0, 34), r.left * k + 3, r.top * k + 11) }
    const img = small.toDataURL('image/jpeg', 0.72)
    // and the board with everything round it, as big as it is
    const code = document.querySelector('.stage .code')?.getBoundingClientRect(); let near = null
    if (code && code.width > 40) {
      const x0 = Math.max(0, code.left - 130), y0 = Math.max(0, code.top - 110), x1 = Math.min(W, code.right + 60), y1 = Math.min(H, code.bottom + 120), z = Math.min(1, 640 / (x1 - x0)); big.width = Math.round((x1 - x0) * z); big.height = Math.round((y1 - y0) * z)
      for (const c of document.querySelectorAll('canvas')) { const r = c.getBoundingClientRect(); if (r.width > 200) c3.drawImage(c, (x0 - r.left) * (c.width / r.width), (y0 - r.top) * (c.height / r.height), (x1 - x0) * (c.width / r.width), (y1 - y0) * (c.height / r.height), 0, 0, big.width, big.height) }
      c3.font = '13px sans-serif'
      for (const [r, text] of papers) { c3.fillStyle = 'rgba(255,245,200,.6)'; c3.fillRect((r.left - x0) * z, (r.top - y0) * z, r.width * z, r.height * z); c3.fillStyle = '#112'; c3.fillText(text, (r.left - x0) * z + 4, (r.top - y0) * z + 14) }
      near = big.toDataURL('image/jpeg', 0.8)
    }
    heard.shots.push({ f: floor(g), t: Math.round(performance.now() - t0), why, is: g.world.glim.is, low: g.stage.flame.low, img, near })
  }
  const wrong = (g, what, more, every = 1) => {
    const key = `${floor(g)}|${what}`, n = (told.get(key) ?? 0) + 1; told.set(key, n); heard.count[key] = n
    if (n > 3 || n % every) return
    heard.wrong.push({ f: floor(g), t: Math.round(performance.now() - t0), what, more }); shoot(g, `${what} ${more}`)
  }
  const words = () => {
    const root = document.querySelector('.stage .code .cm-content'), out = []; if (!root) return out
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = document.createRange()
    for (let t; (t = walk.nextNode()); ) for (const m of t.data.matchAll(/[^\s\u200b]+/g)) { range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length); const b = range.getBoundingClientRect(); if (b.width) out.push({ text: m[0], x0: b.left, x1: b.right, y0: b.top + b.height * 0.2, y1: b.bottom - b.height * 0.08 }) }
    return out
  }
  let last = 0
  const look = stamp => {
    requestAnimationFrame(look); const tick = Math.min(50, (stamp ?? 0) - last); last = stamp ?? 0 // (the time this picture is for: the flame itself never goes more than 50 ms at once)
    const g = window.game, w = g?.world, glim = w?.glim, st = g?.stage; if (!glim || !st?.editor?.view || !w.paint) return
    const now = performance.now(), open = !st.el.classList.contains('away'), b = errand.box
    let faces = 0; if (glim.fire.group.visible && glim.group.visible !== false) faces++
    if (!faces) wrong(g, 'no flame', glim.is)
    if (glim.is !== 'in' && glim.is !== 'crouch' && glim.glass > 0.6 && was && was.is === glim.is && now - was.since > 500) wrong(g, 'glass still lit while it is out', glim.glass.toFixed(2))
    if (b && open) {
      for (const q of words()) {
        const wide = Math.min(b[2], q.x1) - Math.max(b[0], q.x0), high = Math.min(b[3], q.y1) - Math.max(b[1], q.y0); if (wide <= 0 || high <= 0) continue
        const r = ruler ? window.ruler() : null; if (r && r.gap > 0.02) break
        wrong(g, `over ${q.text}`, `${glim.is} gap ${r?.gap} ${r?.by} foot ${st.flame.x.toFixed(0)},${st.flame.y.toFixed(0)}`); break
      }
      // does anything of the page lie on it, or is it in front of a bubble's words
      for (const el of document.querySelectorAll('.stage .say, .stage .slip, .stage .machine, .stage .answer, .stage .ticket')) { const s = getComputedStyle(el); if (el.hidden || s.visibility === 'hidden' || +s.opacity < 0.5 || el.closest('.away')) continue; const r = el.getBoundingClientRect(), wide = Math.min(b[2], r.right) - Math.max(b[0], r.left), high = Math.min(b[3], r.bottom) - Math.max(b[1], r.top); if (r.width > 6 && wide > 6 && high > 6 && glim.is === 'there') wrong(g, `${el.className} lies on it`, `${wide.toFixed(0)}x${high.toFixed(0)} "${(el.textContent || '').slice(0, 40)}"`) }
      if (b[0] < 0 || b[1] < 0 || b[2] > innerWidth || b[3] > innerHeight) if (glim.is === 'there') wrong(g, 'leaves the picture', b.map(x => x.toFixed(0)).join(' '))
    }
    const at = [st.flame.x, st.flame.y], dt = Math.max(1, tick)
    if (was && glim.is === 'there' && was.is === 'there' && dt < 60) { const d = Math.hypot(at[0] - was.at[0], at[1] - was.at[1]); if (d / dt / st.flame.size > 0.07 && d > st.flame.size && errand.speed < 2) wrong(g, 'jumps in one picture', `${d.toFixed(0)} dots in ${dt.toFixed(0)} ms, ${(d / dt / st.flame.size * 1000).toFixed(0)} of its sizes a second`) }
    const since = was && was.is === glim.is ? was.since : now
    // pictures: while it is on its way often, while it stands now and then
    const moved = lastShot ? Math.hypot(at[0] - lastShot.at[0], at[1] - lastShot.at[1]) : 99, busy = glim.is !== 'in' || (was && now - since < 900), code = st.editor.code
    if (open && busy && (!lastShot || now - lastShot.now > ((moved > 14 || glim.is !== lastShot.is || code !== lastShot.code) ? 220 : 2600)) && heard.shots.length < 420) { shoot(g, ''); lastShot = { now, at, is: glim.is, code } }
    was = { now, at, is: glim.is, since }
  }
  const go = () => { import('/src/world/life/flame-errand.ts').then(m => { errand = m.errand; t0 = performance.now(); look() }) }
  setTimeout(go, 1500)
})()
