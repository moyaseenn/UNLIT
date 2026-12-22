export default [{ name: 'town', at: 'at=65-strings', wait: 4, play: async h => {
  await h.run(0.5); await h.go(); await h.down('ArrowRight'); await h.until('game.busy || game.world.body.x > 75.2', 6); await h.up('ArrowRight'); await h.run(0.4)
  for (let i = 0; i < 5 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.3) }
  for (let i = 0; i < 34; i++) { await h.run(1); const s = await h.do('JSON.stringify([[...game.stage.el.querySelectorAll(".keys button")].map(b=>b.textContent), game.stage.owner.up ? game.stage.owner.el.textContent : "", game.stage.glim.up ? game.stage.glim.el.textContent : "", game.stage.editor.code, game.busy, game.stage.el.className])'); h.say(s); if (/Light it|quotes/.test(s) && i > 3 && !h.typed) { h.typed = 1; h.say('typing now'); await h.type('HELLO', 0.2); await h.press('Enter') } if (/Climb it|Go on/.test(s) && h.typed) await h.press('Enter') }
} }]
