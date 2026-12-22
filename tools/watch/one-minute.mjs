/** One minute with the sound on (for tools/watch/talkie.mjs): the title, the quay, the first word at the Radio Tower, the map. */
const can = word => `[...game.stage.el.querySelectorAll('.keys button')].some(b => b.textContent.includes('${word}'))`, past = x => `game.busy || game.world.body.x > ${x}`
const spot = async (h, what) => h.say(`${what} (at ${await h.do('game.world.body.x.toFixed(1) + " m, " + (game.world.body.on?.id ?? "in the air")')})`)
export default [
  { name: 'title', play: async h => { await h.run(1.2); await h.go(); await h.run(5.4) } },
  { name: 'quay', at: 'at=65-strings', play: async h => {
    await h.do('game.world.put(37.6, game.world.island.strip.ground(37.6))'); await h.run(1.4)
    await h.go(); await spot(h, 'she stands on the quay'); await h.run(1.2)
    await spot(h, 'runs on stone'); await h.down('ArrowRight'); await h.until(past(41.2), 4)
    await spot(h, 'hops up on the wood'); await h.down('Space'); await h.run(0.2); await h.up('Space'); await h.until(past(48.7), 4)
    await spot(h, 'jumps'); await h.down('Space'); await h.run(0.3); await h.up('Space'); await h.until(past(55.4), 4)
    await spot(h, 'stops, the lantern swings'); await h.up('ArrowRight'); await h.run(1.7)
    await spot(h, 'turns round, twice'); await h.down('ArrowLeft'); await h.run(0.7); await h.up('ArrowLeft'); await h.down('ArrowRight'); await h.until(past(56.6), 3)
    await spot(h, 'jumps over the lift'); await h.down('Space'); await h.run(0.4); await h.up('Space'); await h.run(0.7)
    await spot(h, 'the end')
  } },
  { name: 'tower', at: 'at=65-strings', wait: 7, play: async h => {
    await h.do("game.book.see('opening')"); await h.run(1.4); await h.go(); await h.run(0.3); await h.down('ArrowRight'); await h.until(past(75.2), 5); await h.up('ArrowRight')
    await spot(h, 'at the Radio Tower'); await h.run(0.3)
    for (let i = 0; i < 6 && !(await h.do('game.busy')); i++) { await h.press('Enter'); await h.run(0.3) }
    await h.until(can('Light it'), 14); await h.run(2.2)
    await spot(h, 'writes'); await h.type('HELLO', 0.27); await h.run(0.8)
    await spot(h, 'runs it'); await h.press('Enter'); await h.until(can('Climb it'), 16)
    await spot(h, 'it is lit'); await h.run(1.6); await h.press('Enter'); await h.until('!game.busy', 8); await h.run(4.2)
    await spot(h, 'the map'); await h.press('KeyM'); await h.run(2.3); await h.press('ArrowRight'); await h.run(1.4); await h.press('ArrowRight'); await h.run(1.4); await h.press('ArrowLeft'); await h.run(1.3); await h.press('Escape'); await h.run(1.6)
    await spot(h, 'the end')
  } },
]
