// In the page: window.ruler() says for this very picture how far Glim is from every letter of the code (in letters), what it covers, and how many flames burn.
window.ruler = () => {
  const g = window.game, w = g.world, s = g.stage, glim = w.glim, cam = w.camera, V = glim.light.constructor, W = innerWidth, H = innerHeight, out = {}
  const onPage = p => { const q = p.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H] }
  // every fire in the scene that is drawn right now: with a face or without
  let faces = 0, bare = 0; const fires = []
  w.scene.traverseVisible(o => { const u = o.material && o.material.uniforms; if (u && u.uBits && u.uAB && !fires.includes(u)) { fires.push(u); u.uBits.value.y > .5 ? faces++ : bare++ } })
  out.faces = faces; out.bare = bare; out.is = glim.is; out.pane = glim.pane; out.glass = +glim.glass.toFixed(2)
  const strokes = f => { const u = f.card.u, AB = u.uAB.value, RS = u.uRS.value, foot = u.uFoot.value, R = u.uRight.value, U = u.uUp.value, all = []
    const n = u.uLicks.value, use = i => i < 9 || (i < 9 + 39 ? i < 9 + n * 3 : u.uBits.value.y > .5)
    const one = onPage(foot), two = onPage(foot.clone().add(R)), px = Math.hypot(two[0] - one[0], two[1] - one[1])
    for (let i = 0; i < AB.length; i++) { if (!use(i)) continue; const a = AB[i], r = RS[i]; if (r.x <= 0 && r.y <= 0) continue
      for (let k = 0; k <= 4; k++) { const t = k / 4, p = onPage(foot.clone().addScaledVector(R, a.x + (a.z - a.x) * t).addScaledVector(U, a.y + (a.w - a.y) * t)); all.push([p[0], p[1], (r.x + (r.y - r.x) * t) * px, i]) } }
    return all }
  const dots = glim.fire.group.visible ? strokes(glim.fire) : [], spark = false ? strokes(glim.spark) : []
  out.box = dots.reduce((b, d) => [Math.min(b[0], d[0] - d[2]), Math.min(b[1], d[1] - d[2]), Math.max(b[2], d[0] + d[2]), Math.max(b[3], d[1] + d[2])], [1e4, 1e4, -1e4, -1e4]).map(x => +x.toFixed(1))
  if (!s || !s.editor || !s.editor.view) return out
  // every letter of the code, as its ink lies on the page
  const c = (window.rulerC ??= document.createElement('canvas').getContext('2d')), dom = s.editor.view.contentDOM, st = getComputedStyle(dom), it = document.createTreeWalker(dom, 4), ink = []
  const zoom = dom.getBoundingClientRect().width / Math.max(1, dom.offsetWidth)
  let node, one = 0; while ((node = it.nextNode())) { const e = getComputedStyle(node.parentElement); c.font = `${e.fontStyle} ${e.fontWeight} ${e.fontSize} ${e.fontFamily}`; const m0 = c.measureText('x'); one = Math.max(one, m0.width * zoom)
    for (let i = 0; i < node.data.length; i++) { const ch = node.data[i]; if (/\s|\u200b/.test(ch)) continue; const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); const b = r.getBoundingClientRect(); if (!b.width) continue; const m = c.measureText(ch), base = b.top + b.height * m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent); ink.push([ch, b.left - m.actualBoundingBoxLeft * zoom, base - m.actualBoundingBoxAscent * zoom, b.left + m.actualBoundingBoxRight * zoom, base + m.actualBoundingBoxDescent * zoom]) } }
  out.letter = +one.toFixed(1)
  const near = list => { let best = [1e4, '', -1]; for (const [x, y, r, i] of list) for (const [k, l] of ink.entries()) { const d = Math.hypot(Math.max(l[1] - x, 0, x - l[3]), Math.max(l[2] - y, 0, y - l[4])) - r; if (d < best[0]) best = [d, l[0] + k, i] } return best }
  if (dots.length && ink.length) { const n = near(dots); out.gap = +(n[0] / one).toFixed(2); out.at = n[1]; out.by = n[2] < 9 ? 'body' : n[2] < 48 ? 'lick' + Math.floor((n[2] - 9) / 3) : n[2] < 57 ? 'front' : 'arm' + (n[2] - 57 < 5 ? 'L' : 'R') }
  if (spark.length && ink.length) { const n = near(spark); out.spark = +(n[0] / one).toFixed(2) }
  out.flame = [s.flame.x, s.flame.y, s.flame.low, s.flame.shown].map(x => +x.toFixed(2)); out.size = +s.flame.size.toFixed(1)
  return out
}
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
