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
