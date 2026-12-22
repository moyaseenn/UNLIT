const past = x => `game.busy || game.world.body.x > ${x}`, can = word => `[...game.stage.el.querySelectorAll('.keys button')].some(b => b.textContent.includes('${word}'))`
export default [
  // the evening as it starts: she runs along the lit quay, the last lamp, the moths, the lights go out one after the other, she falls, and somebody calls
  { name: 'open', at: 'go', wait: 4, play: async h => {
    await h.run(0.3); await h.down('ArrowRight'); await h.run(0.9); await h.go('run'); await h.run(1.3); await h.down('Space'); await h.run(0.3); await h.up('Space'); await h.run(1.5); await h.down('Space'); await h.run(0.15); await h.up('Space'); await h.run(1.6); await h.cut()
    await h.until('game.world.body.x > 63.3', 14); await h.up('ArrowRight'); await h.until('!!game.onEnter', 14); await h.run(0.5)
    await h.go('moths'); await h.run(0.6); await h.press('Enter'); await h.run(2); await h.until("!game.scene && game.world.shot.k === 'walk'", 24); await h.run(3.6); await h.cut()
  } },
  { name: 'title', play: async h => { await h.run(1.6); await h.go('title'); await h.run(4) } },
  { name: 'tower', at: 'at=65-strings', wait: 6, play: async h => {
    await h.do("game.book.see('opening'); game.book.see('name')"); await h.run(1.4); await h.down('ArrowRight'); await h.until(past(75.2), 5); await h.up('ArrowRight'); await h.run(0.6)
    for (let i = 0; i < 6 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.3) }
    await h.run(1.6); await h.go('sign'); await h.run(2.7); await h.cut() // the sign comes down on its chains, and Glim jumps over
    for (let i = 0; i < 60; i++) { if (await h.do(can('Go on'))) { await h.run(0.5); await h.press('Enter') } if (await h.do(can('Light it'))) break; await h.run(0.4) }
    await h.go('writes'); await h.run(0.5); await h.type('HELLO', 0.26); await h.run(0.6); await h.press('Enter'); await h.until(can('Climb it'), 16); await h.run(0.6); await h.cut()
  } },
]
