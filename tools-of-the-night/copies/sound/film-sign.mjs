const past = x => `game.busy || game.world.body.x > ${x}`, can = word => `[...game.stage.el.querySelectorAll('.keys button')].some(b => b.textContent.includes('${word}'))`
export default [{ name: 'tower', at: 'at=65-strings', wait: 6, play: async h => {
  await h.do("game.book.see('opening'); game.book.see('name')"); await h.run(1.4); await h.down('ArrowRight'); await h.until(past(75.2), 5); await h.up('ArrowRight'); await h.run(0.6)
  for (let i = 0; i < 6 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.3) }
  await h.until(can('Go on'), 8); await h.run(0.7); await h.go('sign'); await h.run(0.8); await h.press('Enter'); await h.run(2.3); await h.cut()
} }]
