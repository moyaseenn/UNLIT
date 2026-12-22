/**
 * Does anything on the coding screen lie on something one has to read? This runs in the game's page
 * (tools/watch/houses.mjs … --every --with tools/watch/cover.js) and looks seven times a second at every word there is:
 * whose word it is, whether something drawn above it covers it, and whether the edge of the window cuts it.
 * What stays for a third of a second or longer is kept: window.heard = [{ step, what, on, word, ms, dots }], the longest first.
 */
{
  /** Everything with words on it: what it's called here, and how high it lies (stage.css). */
  const PARTS = [['.code .cm-line', 'the code', 2], ['.lantern', 'a lantern', 3], ['.picture', 'the moving picture', 3], ['.nights > *', 'the nights', 3], ['.slip', 'the job', 4], ['.scrap', "N.'s scrap", 5], ['.keys button', 'the keys', 5], ['.say', 'a balloon', 7], ['.ticket', 'a card', 8], ['.answer', 'the slip to write on', 9]]
  const found = new Map(), said = new Map()
  const seen = el => { for (let e = el; e && e !== document.body; e = e.parentElement) { const s = getComputedStyle(e); if (e.hidden || s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) < 0.5) return false } return true }
  const note = (what, on, word, dots) => {
    const g = window.game, k = `${what} / ${on} / ${word}`, f = found.get(k) ?? { step: g.stage.at ?? '', what, on, word, ms: 0, dots: 0 }
    f.ms += 150; f.dots = Math.max(f.dots, Math.round(dots)); found.set(k, f)
    window.heard = [...found.values()].filter(q => q.ms >= 300).sort((a, b) => b.ms - a.ms)
  }
  setInterval(() => {
    const st = window.game?.stage?.el; if (!st || st.classList.contains('away')) return
    const parts = PARTS.flatMap(([css, name, z]) => [...st.querySelectorAll(css)].filter(seen).map(el => ({ el, z, name: css === '.say' ? `${el === window.game.stage.owner.el ? "the owner's" : "Glim's"} balloon` : name, box: el.getBoundingClientRect(), round: css === '.say' })))
    for (const p of parts) {
      const walk = document.createTreeWalker(p.el, NodeFilter.SHOW_TEXT)
      for (let n; (n = walk.nextNode()); ) {
        if (!n.nodeValue.trim() || !seen(n.parentElement)) continue
        for (const m of n.nodeValue.matchAll(/\S+/g)) {
          const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length)
          const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 4) continue
          const out = Math.max(b.right - innerWidth, -b.left, b.bottom - innerHeight, -b.top); if (out > 1) { if (out < 160) note('the edge of the window', p.name, m[0], out); continue } // farther out it's only waiting for its turn
          for (const q of parts) {
            if (q.z <= p.z || q.el === p.el || q.el.contains(p.el) || q.name === 'the moving picture') continue // (the picture's sheet is as big as the window, and empty but for the things on it)
            const c = q.box, w = Math.min(b.right, c.right) - Math.max(b.left, c.left), h = Math.min(b.bottom, c.bottom) - Math.max(b.top, c.top); if (w < 5 || h < (b.bottom - b.top) * 0.3) continue
            // a balloon is round: is the word inside, or only in the corner beside it?
            if (q.round) { const cx = (c.left + c.right) / 2, cy = (c.top + c.bottom) / 2, x = Math.max(b.left, Math.min(b.right, cx)), y = Math.max(b.top, Math.min(b.bottom, cy)); if (((x - cx) / (c.width / 2)) ** 2 + ((y - cy) / (c.height / 2)) ** 2 > 0.94) continue }
            note(q.name, p.name, m[0], w)
          }
        }
      }
    }
  }, 150)
}
