(() => {
  // only what a person can see
  const out = []
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const n = walk.currentNode
    const t = n.textContent.replace(/\u00a0/g, ' ')
    if (!t.trim()) continue
    const r = document.createRange(); r.selectNodeContents(n)
    const b = r.getBoundingClientRect()
    if (b.width < 1 || b.height < 1) continue
    if (b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue
    if (n.parentElement.closest('svg.moth')) continue
    let e = n.parentElement, op = 1, hid = false
    for (let q = e; q; q = q.parentElement) { const s = getComputedStyle(q); op *= +s.opacity; if (s.visibility === 'hidden' || s.display === 'none') hid = true }
    if (hid || op < 0.15) continue
    out.push({ y: Math.round(b.top), x: Math.round(b.left), h: b.height, t, tag: e.tagName })
  }
  out.sort((a, b) => Math.abs(a.y - b.y) > 6 ? a.y - b.y : a.x - b.x)
  let lines = [], cur = null
  for (const o of out) {
    if (cur && Math.abs(cur.y - o.y) <= 6) { cur.t += (/\s$/.test(cur.t) || /^\s/.test(o.t) ? '' : ' ') + o.t }
    else { cur = { y: o.y, x: o.x, t: o.t }; lines.push(cur) }
  }
  return lines.map(l => l.x + ',' + l.y + '  ' + l.t).join('\n')
})()
