const LOOK = `(() => { const s = game.stage, a = document.activeElement, t = e => (e && !e.hidden && e.getClientRects().length ? e.textContent.trim().slice(0, 60) : ''); return { keys: [...s.el.querySelectorAll('.keys button')].map(b => b.textContent.trim()).join(' | '), focus: (a?.tagName ?? '') + '.' + (a?.className?.slice?.(0, 24) ?? ''), code: s.editor.code.slice(0, 120), slip: t(s.el.querySelector('.slip')), note: [...document.querySelectorAll('.paper, .ask, .note')].map(t).filter(Boolean).join(' / ').slice(0, 90), says: [...document.querySelectorAll('.says .say')].map(t).filter(Boolean).join(' // '), busy: game.busy } })()`
// a player who reads the keys. words: what they type into the gaps, one after the other
const play = (id, words, most, set = '') => ({ name: id, at: `at=${id}&go`, wait: 6, play: async h => {
  await h.do("game.book.see('opening'); game.book.see('name');" + set); await h.run(0.6); await h.go()
  const at = await h.do(`(() => { const w = game.world, i = w.island.lots.findIndex(l => l.id === '${id}'), s = w.lot(i).s - 1.5; w.put(s, w.island.strip.ground(s)); return [i, s, game.world.body.x, game.book.level('${id}')].join() })()`); console.log('stands at', at); await h.run(0.8)
  for (let i = 0; i < 12 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.3); if (i % 3 === 2) { await h.down('ArrowRight'); await h.run(0.2); await h.up('ArrowRight'); await h.run(0.3) } }
  let last = '', left = [...words], ready = false
  for (let i = 0; i < most * 2; i++) {
    await h.run(0.5); const k = await h.do(LOOK), s = JSON.stringify(k); if (s !== last) console.log((h.picture() / 30).toFixed(2), s.slice(0, 420)); last = s
    if (/Climb it|Light the big/.test(k.keys)) { await h.run(2); break }
    if (/Go on|Got it|Ready/.test(k.keys)) { await h.run(0.8); await h.press('Enter'); continue }
    if (/INPUT/.test(k.focus) || /cm-content/.test(k.focus)) { if (left.length && !ready) { await h.run(0.6); h.say('types ' + left[0]); const w = left.shift(); for (const part of w.split('\t')) { if (part) await h.type(part, 0.2); if (w.includes('\t')) { await h.press('Tab'); await h.run(0.2) } } await h.run(0.5); h.say('Enter'); await h.press('Enter'); ready = false } }
  }
} })
export default [play('65-names', (process.env.WORDS ?? 'Rigde|Ridge|x').split('|'), Number(process.env.MOST ?? 40))]
