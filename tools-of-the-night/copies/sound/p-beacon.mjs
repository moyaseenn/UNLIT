const LOOK = `(() => { const s = game.stage, b = game.world.body, t = e => (e && e.getClientRects().length ? e.textContent.trim().slice(0, 60) : ''); return [b.x.toFixed(1), b.y.toFixed(1), game.busy ? 'busy' : '', game.world.shot.k, 'keys: ' + [...s.el.querySelectorAll('.keys button')].map(b => b.textContent.trim()).join(' | '), 'code: ' + JSON.stringify(s.editor.code.slice(0, 40)), (document.activeElement?.className ?? '').slice(0, 20), [...document.querySelectorAll('.hint.on')].map(t).filter(Boolean).join(' // ')].join(' ') })()`
const CODE = 'print("NURA CALLING")\nprint()\nprint("\\"YOU STILL HAVE MY COAT\\"")\nprint("NURA CALLING")'
export default [{ name: 'beacon', at: 'at=65-strings', wait: 6, play: async h => {
  await h.do("game.book.see('opening'); game.book.see('name'); for (const n of [0, 1, 2]) game.book.win('65-strings', n, null, '')"); await h.run(0.6)
  console.log(await h.do("(() => { const w = game.world, i = w.island.lots.findIndex(l => l.id === '65-strings'), l = w.lot(i); w.light(i, 3, false); const all = w.ground.ledges(l.s, 6).map(q => [q.id, q.x0.toFixed(1), q.x1.toFixed(1), q.y.toFixed(2)].join(' ')); return i + ' at ' + l.s.toFixed(1) + ' ground ' + l.y.toFixed(1) + ' level ' + game.book.level('65-strings') + ' :: ' + all.join(' ; ') })()"))
  const Y = Number(process.env.UP ?? 0), X = Number(process.env.X ?? 0); if (!Y) return
  await h.do(`game.world.put(${X}, ${Y})`); await h.run(1.2); console.log(await h.do(LOOK))
  for (let i = 0; i < 6 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.5) } console.log(await h.do(LOOK))
  let put = false, last = ''; for (let i = 0; i < 120; i++) { const s = await h.do(LOOK); if (s !== last) console.log('>>', s.slice(0, 260)); last = s; if (/Light the big/.test(s)) break
    if (/Go on/.test(s)) { await h.run(0.5); await h.press('Enter') } else if (/cm-content/.test(s) && !put) { put = true; await h.do(`(() => { const v = game.stage.editor.view; v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: ${JSON.stringify(CODE)} } }) })()`); await h.run(0.5); await h.press('Meta+Enter') } await h.run(0.5) }
  await h.run(0.8); await h.go('beacon'); await h.run(0.4); await h.press('Enter'); await h.until('!game.busy', 10); await h.run(6); await h.down('ArrowRight'); await h.run(2.5); await h.cut()
} }]
