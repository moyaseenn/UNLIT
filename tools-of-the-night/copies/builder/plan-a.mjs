const keys = t => `document.querySelector(".keys").textContent.includes(${JSON.stringify(t)})`, ASK = 'document.querySelector(".answer textarea")'
const L = `game.world.lot(game.world.island.lots.findIndex(l=>l.id==='build-65-1'))`
export default async h => {
  await h.do(`game.world.put(${L}.s-0.6)&&0`); await h.go(1.2)
  await h.press('Enter'); await h.roll('1-in', 9, 12, keys('Go on'), 0.6)
  await h.press('Enter'); await h.go(0.6); await h.until(keys('Go on'))
  await h.press('Enter'); await h.roll('2-down', 8, 15, ASK, 0.5)
  await h.type('3'); await h.press('Enter'); await h.roll('3-order', 6, 15, keys('Run it'), 0.7)
  await h.type('print("SQUAWK!")\nprint(biscuits)'); await h.go(0.4)
  await h.press('Meta+Enter'); await h.roll('4-run', 16, 12, keys('Go on'), 0.6)
  await h.press('Enter'); await h.roll('5-up', 6, 15, keys('Go on'), 0.5)
  await h.press('Enter'); await h.go(0.5); await h.until(keys('Go on')); await h.shot('ask2')
  await h.press('Enter'); await h.roll('6-down', 8, 15, ASK, 0.5)
}
