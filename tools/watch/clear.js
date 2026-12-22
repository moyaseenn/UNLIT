/**
 * Is Glim ever in front of a letter? Put into the page while the houses are played: node tools/watch/houses.mjs <folder> --with tools/watch/clear.js
 * In every picture the box round everything that is drawn of Glim (errand.box: body, hands, licks, tail) is held against every word of the code.
 */
(() => {
  const AIR = 2, told = new Set()
  let errand = null
  /** the ink of every word on the sign, as it is on the screen right now */
  const words = () => {
    const root = document.querySelector('.stage .code .cm-content'), out = []
    if (!root) return out
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), range = document.createRange()
    for (let t; (t = walk.nextNode()); ) for (const m of t.data.matchAll(/\S+/g)) {
      range.setStart(t, m.index); range.setEnd(t, m.index + m[0].length)
      const b = range.getBoundingClientRect()
      if (b.width) out.push({ text: m[0], x0: b.left, x1: b.right, y0: b.top + b.height * 0.2, y1: b.bottom - b.height * 0.08 })
    }
    return out
  }
  const look = () => {
    requestAnimationFrame(look)
    const b = errand?.box, g = window.game
    if (!b || !g) return
    for (const w of words()) {
      const wide = Math.min(b[2] + AIR, w.x1) - Math.max(b[0] - AIR, w.x0), high = Math.min(b[3] + AIR, w.y1) - Math.max(b[1] - AIR, w.y0)
      if (wide <= 0 || high <= 0) continue
      const key = `${g.stage.editor.code.slice(0, 40)}|${w.text}|${errand.out}`
      if (told.has(key)) continue
      told.add(key)
      console.error(`Glim ${errand.out ? (errand.there ? 'stands or walks' : 'comes out') : 'flies home'} in front of ${w.text}: ${Math.round(wide)} x ${Math.round(high)} dots, it is ${b.map(Math.round)}`)
    }
  }
  import('/src/world/life/flame-errand.ts').then(m => { errand = m.errand; look() })
})()
