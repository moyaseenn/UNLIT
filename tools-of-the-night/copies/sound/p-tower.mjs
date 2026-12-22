const past = x => `game.busy || game.world.body.x > ${x}`
const LOOK = `(() => { const s = game.stage, a = document.activeElement, t = e => (e && !e.hidden && e.getClientRects().length ? e.textContent.trim().slice(0, 70) : ''); return { keys: [...s.el.querySelectorAll('.keys button')].map(b => b.textContent.trim()).join(' | '), focus: a?.className?.slice?.(0, 24) ?? '', code: s.editor.code.slice(0, 60), says: [...document.querySelectorAll('.say')].map(t).filter(Boolean).join(' // '), busy: game.busy } })()`
export default [
  { name: 'tower', at: 'at=65-strings', wait: 6, play: async h => {
    await h.do("game.book.see('opening'); game.book.see('name')"); await h.run(1.4); await h.go(); await h.run(0.3); await h.down('ArrowRight'); await h.until(past(75.2), 5); await h.up('ArrowRight'); await h.run(0.3)
    for (let i = 0; i < 6 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.3) }
    let last = '', typed = false, ran = false, lit = 0
    for (let i = 0; i < 90; i++) {
      await h.run(0.5); const k = await h.do(LOOK), s = JSON.stringify(k); if (s !== last) console.log((h.picture() / 30).toFixed(2), s.slice(0, 330)); last = s
      if (/Climb it|Go down|Next/.test(k.keys)) { await h.run(2.5); break }
      if (/Go on|Got it|Ready/.test(k.keys)) { await h.run(0.8); await h.press('Enter'); continue }
      if (!typed && /cm-content/.test(k.focus)) { await h.run(0.8); h.say('writes'); await h.type('HELLO', 0.27); typed = true; await h.run(0.7); continue }
      if (typed && !ran) { h.say('runs'); await h.press('Enter'); ran = true }
    }
  } },
]
