/**
 * Runs inside the page: where our character is in the picture, how much of them
 * can be seen, and how bright and how busy it is behind their head. It finds out
 * by drawing the picture again without them, and once more with nothing but them.
 */
window.where = () => {
  const w = window.game?.world ?? window.world; if (!w?.kid) return {}
  const gl = w.ink.gl.getContext(), k = w.ink.gl.domElement.width / innerWidth, high = w.ink.gl.domElement.height
  const at = w.kid.group.position, [foot, hood, lamp] = [[at.x, at.y, at.z], [at.x, at.y + 1.28, at.z], w.kid.light.toArray()].map(p => w.project(p)), tall = foot.y - hood.y
  const box = { x: Math.round(Math.min(foot.x, lamp.x) - tall * 0.6), y: Math.round(lamp.y - tall * 0.5), w: Math.round(Math.abs(foot.x - lamp.x) + tall * 1.2), h: Math.round(foot.y - lamp.y + tall * 0.7) }
  const bright = (d, i) => (d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114) / 2.55
  const draw = () => {
    w.ink.render(w.scene, w.camera, w.town, w.walk.s, w.clock)
    const n = [Math.round(box.w * k), Math.round(box.h * k)], d = new Uint8Array(n[0] * n[1] * 4)
    gl.readPixels(Math.round(box.x * k), Math.round(high - (box.y + box.h) * k), n[0], n[1], gl.RGBA, gl.UNSIGNED_BYTE, d); return d
  }
  const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 40) n++; return n }
  const kid = w.kid.group, others = w.scene.children.filter(o => o !== kid && o !== w.sky.group && o !== w.sea && o.visible)
  const full = draw(); kid.visible = false; const without = draw()
  for (const o of others) o.visible = false
  const nobody = draw(); kid.visible = true; const alone = draw()
  for (const o of others) o.visible = true
  draw()
  // the piece of the world right behind the head
  const all = [], wide = Math.round(box.w * k)
  for (let y = hood.y - tall * 0.25; y < hood.y + tall * 0.6; y += 1 / k) for (let x = foot.x - tall * 0.45; x < foot.x + tall * 0.45; x += 1 / k) {
    const px = Math.round((x - box.x) * k), py = Math.round((box.y + box.h - y) * k); if (px < 0 || py < 0 || px >= wide || py >= Math.round(box.h * k)) continue
    all.push(bright(without, (py * wide + px) * 4))
  }
  const mean = all.reduce((a, b) => a + b, 0) / all.length, spread = Math.sqrt(all.reduce((a, b) => a + (b - mean) ** 2, 0) / all.length)
  const m = w.project(w.moonFrom(w.now, 300).toArray()), round = n => Math.round(n * 10) / 10
  return {
    x: round((foot.x + hood.x) / 2), y: round((foot.y + hood.y) / 2), lamp: [round(lamp.x), round(lamp.y)], moon: [round(m.x), round(m.y), round(innerWidth * 0.095 * w.moon.size)],
    tall: round((tall / innerHeight) * 100), seen: Math.min(100, Math.round((100 * differ(full, without)) / Math.max(1, differ(alone, nobody)))), behind: round(mean), busy: round(spread),
  }
}
