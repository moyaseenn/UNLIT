// Does anybody jump, slide or fold up? Every build goes through every pose and every change of pose, and walks. Only numbers, no pictures.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const base = process.env.URL || 'http://127.0.0.1:4174/', b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 320, height: 200 }, deviceScaleFactor: 1 })
page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=65-strings`, { timeout: 120000 }); await page.waitForFunction(() => window.tick, null, { timeout: 120000 })
const out = await page.evaluate(() => {
  const w = game.world, rows = [], POSES = ['idle', 'talk', 'point', 'wave', 'cheer', 'work', 'asleep', 'sit', 'cold', 'think', 'dance', 'startle', 'carry', 'lean', 'beckon', 'walk'], B = { armL: 11, foreL: 12, armR: 13, foreR: 14, footL: 17, footR: 20, head: 3 }
  const V = w.now.eye.clone().constructor, pos = (m, y = 0) => { const v = new V(0, y, 0); return v.applyMatrix4(m) }
  for (const build of ['small', 'tall', 'round', 'broad', 'child', 'old']) {
    const f = w.person({ build, head: 'bald' }, 7), arm = f.shape.arm; f.mesh.visible = false; f.at.set(0, 0, 0); f.yaw = 0
    // the painted body gets its bones in pose(): listen in
    let M = null; const p = f.painted, was = p.pose.bind(p); p.pose = m => { M = m; was(m) }
    const step = () => { f.update(1 / 60) }, hand = side => pos(M[side ? B.foreR : B.foreL], -arm / 2), shoulder = side => pos(M[side ? B.armR : B.armL])
    for (let i = 0; i < 120; i++) step()
    let worst = { v: 0 }, fold = { d: 9 }, inside = { d: 9 }
    for (const a of POSES) for (const c of POSES) {
      if (a === 'walk' || c === 'walk') continue
      f.pose = a; for (let i = 0; i < 50; i++) step(); f.pose = c; let L = hand(0), R = hand(1), H = pos(M[B.head], 0.1)
      for (let i = 0; i < 70; i++) {
        step(); const l = hand(0), r = hand(1), h = pos(M[B.head], 0.1), v = Math.max(l.distanceTo(L), r.distanceTo(R), h.distanceTo(H)) * 60; if (v > worst.v) worst = { v, a, c, i }
        for (const [q, s] of [[l, shoulder(0)], [r, shoulder(1)]]) { const d = q.distanceTo(s) / arm; if (d < fold.d) fold = { d, a, c } }
        L = l; R = r; H = h
      }
    }
    // the walk: how far does a foot that is down slide, how many steps a second, does one always stand
    f.pose = 'walk'; f.pace = f.stroll; let slide = 0, steps = 0, air = 0, lo = 9, hi = 0, last = [null, null], x = 0, downs = [true, true]
    for (let i = 0; i < 60 * 10; i++) {
      x += f.pace / 60; f.at.z = x; step(); const feet = [B.footL, B.footR].map(k => pos(M[k])); const hip = pos(M[1]).y; if (i < 120) { last = feet; continue }
      lo = Math.min(lo, hip); hi = Math.max(hi, hip); let any = false
      feet.forEach((q, k) => { const down = q.y < 0.0015; if (down) any = true; if (down && last[k].y < 0.0015) slide = Math.max(slide, Math.abs(q.z - last[k].z) * 60); if (down && !downs[k]) steps++; downs[k] = down }); if (!any) air++; last = feet
    }
    rows.push(`${build.padEnd(6)} fastest hand or head ${worst.v.toFixed(1)} m/s (${worst.a} > ${worst.c}, picture ${worst.i}) | tightest arm ${fold.d.toFixed(2)} (${fold.a} > ${fold.c}) | walks ${f.stroll.toFixed(2)} m/s, ${(steps / 8).toFixed(2)} steps/s, foot slides ${(slide * 100).toFixed(1)} cm/s, both feet up ${air} of 480, hips ${((hi - lo) * 100).toFixed(1)} cm up and down`)
    w.goodbye(f)
  }
  return rows
})
console.log(out.join('\n')); await b.close()
