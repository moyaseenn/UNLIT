const LOOK = `(() => { const g = game, b = g.world.body, t = e => (e && e.getClientRects().length ? e.textContent.trim().slice(0, 50) : ''); return [b.x.toFixed(1), b.y.toFixed(1), g.busy ? 'busy' : '', g.scene ? 'scene' : '', g.push ? 'push' : '', g.onEnter ? 'ENTER' : '', g.last?.on ? 'lamp' : '', g.world.shot.k, [...document.querySelectorAll('.says .say, .hint')].map(t).filter(Boolean).join(' // ')].join(' ') })()`
export default [{ name: 'open', at: 'go', wait: 4, play: async h => {
  await h.run(0.3); await h.go('open'); await h.down('ArrowRight')
  let pressed = 0, right = true
  for (let i = 0; i < 170; i++) {
    await h.run(0.5); const s = await h.do(LOOK); console.log('>>', (h.picture() / 30).toFixed(1), s.slice(0, 200))
    if (/ENTER/.test(s)) { await h.run(0.6); await h.press('Enter') }
    if (/ scene {2}/.test(s) && /pose/.test(s) && right) { await h.up('ArrowRight'); right = false }
    if (!right && !/scene/.test(s) && /walk/.test(s)) { await h.run(5); break }
  }
} }]
