(() => {
  // only what a person can see: every word, where it stands, and what's typed into boxes
  const out = []
  const see = (e) => { let op = 1; for (let q = e; q; q = q.parentElement) { const s = getComputedStyle(q); op *= +s.opacity; if (s.visibility === 'hidden' || s.display === 'none') return false } return op >= 0.15 }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walk.nextNode()) {
    const n = walk.currentNode, t = n.textContent.replace(/\u00a0/g, ' ')
    if (!t.trim()) continue
    const e = n.parentElement
    if (!e || /^(SCRIPT|STYLE|TITLE)$/.test(e.tagName)) continue
    const r = document.createRange(); r.selectNodeContents(n)
    const b = r.getBoundingClientRect()
    if (b.width < 1 || b.height < 1 || b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue
    if (!see(e)) continue
    out.push({ y: Math.round(b.top), x: Math.round(b.left), t })
  }
  for (const i of document.querySelectorAll('input,textarea')) { const b = i.getBoundingClientRect(); if (b.width > 1 && see(i)) out.push({ y: Math.round(b.top), x: Math.round(b.left), t: '[box: ' + (i.value || '(' + i.placeholder + ')') + ']' }) }
  out.sort((a, b) => Math.abs(a.y - b.y) > 6 ? a.y - b.y : a.x - b.x)
  const lines = []; let cur = null
  for (const o of out) {
    if (cur && Math.abs(cur.y - o.y) <= 6) cur.t += (/\s$/.test(cur.t) || /^\s/.test(o.t) ? '' : ' ') + o.t
    else { cur = { y: o.y, x: o.x, t: o.t }; lines.push(cur) }
  }
  return lines.map(l => l.x + ',' + l.y + '  ' + l.t).join('\n')
})()
