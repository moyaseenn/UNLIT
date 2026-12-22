/**
 * One minute of UNLIT with the sound on: the title, a run along the lit quay, the last lamp and the moths, the first word
 * on the Radio Tower and its big lamp. Each take plays the real game with real keys, and talkie.mjs films it.
 *   SOUND_PORT=4198 node tools/watch/talkie.mjs tools/watch/one-minute.mjs <out.mp4>
 */
const past = x => `game.busy || game.world.body.x > ${x}`, can = word => `[...game.stage.el.querySelectorAll('.keys button')].some(b => b.textContent.includes('${word}'))`
const door = async h => {
  await h.do("game.book.see('opening'); game.book.see('name')"); await h.run(1.4); await h.down('ArrowRight'); await h.until(past(75.2), 5); await h.up('ArrowRight'); await h.run(0.6)
  for (let i = 0; i < 6 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.3) }
}
/** the last floor's answer, which goes on the paper in one piece, the way somebody pastes it */
const CALL = 'print("NURA CALLING")\nprint()\nprint("\\"YOU STILL HAVE MY COAT\\"")\nprint("NURA CALLING")'
const paste = `(() => { const v = game.stage.editor.view; v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: ${JSON.stringify(CALL)} } }) })()`
export default [
  { name: 'title', play: async h => { await h.run(1.6); await h.go('title'); await h.run(4) } },
  // the evening as it starts: she runs along the lit quay, the last lamp, the moths, the lights go out one after the other, she falls, and somebody calls
  { name: 'open', at: 'go', wait: 4, play: async h => {
    await h.run(0.3); await h.down('ArrowRight'); await h.run(0.9); await h.go('run'); await h.run(1.3); await h.down('Space'); await h.run(0.3); await h.up('Space'); await h.run(1.5); await h.down('Space'); await h.run(0.15); await h.up('Space'); await h.run(1.6); await h.cut()
    await h.until('game.world.body.x > 63.3', 14); await h.up('ArrowRight'); await h.until('!!game.onEnter', 14); await h.run(0.5)
    await h.go('moths'); await h.run(0.6); await h.press('Enter'); await h.run(2); await h.until("!game.scene && game.world.shot.k === 'walk'", 24); await h.run(3.6); await h.cut()
  } },
  // the first house: the sign comes down on its chains and Glim jumps over, then the first word, and it stands on the house in light
  { name: 'tower', at: 'at=65-strings', wait: 6, play: async h => {
    await door(h); await h.until(can('Go on'), 8); await h.run(0.7); await h.go('sign'); await h.run(0.8); await h.press('Enter'); await h.run(2.3); await h.cut()
    for (let i = 0; i < 60; i++) { if (await h.do(can('Go on'))) { await h.run(0.5); await h.press('Enter') } if (await h.do(can('Light it'))) break; await h.run(0.4) }
    await h.go('writes'); await h.run(0.5); await h.type('HELLO', 0.26); await h.run(0.6); await h.press('Enter'); await h.until(can('Climb it'), 16); await h.run(0.6); await h.cut()
  } },
  // its last floor: the big lamp, and down into the street again
  { name: 'lamp', at: 'at=65-strings', wait: 6, play: async h => {
    await h.do("game.book.see('opening'); game.book.see('name'); for (const n of [0, 1, 2]) game.book.win('65-strings', n, null, '')"); await h.run(0.6)
    await h.do("game.world.light(game.world.island.lots.findIndex(l => l.id === '65-strings'), 3, false)"); await h.do('game.world.put(72.3, 13.9)'); await h.run(1.2)
    for (let i = 0; i < 6 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.5) }
    let put = false; for (let i = 0; i < 120 && !(await h.do(can('Light the big'))); i++) {
      if (await h.do(can('Go on'))) { await h.run(0.5); await h.press('Enter') } else if (!put && await h.do("/cm-content/.test(document.activeElement?.className ?? '')")) { put = true; await h.do(paste); await h.run(0.5); await h.press('Meta+Enter') }
      await h.run(0.5)
    }
    await h.run(0.8); await h.go('beacon'); await h.run(0.4); await h.press('Enter'); await h.until('!game.busy', 10); await h.run(6); await h.down('ArrowRight'); await h.run(2.5); await h.cut()
  } },
]
