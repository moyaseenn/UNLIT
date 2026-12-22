// Which meshes of the town have corners inside the ferry?
import { chromium } from 'playwright'
const [port = '4183', at = '66-indices'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 450 } }); p.setDefaultTimeout(150000)
p.on('pageerror', e => console.log('pageerror', e.message))
await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
await p.goto(`http://127.0.0.1:${port}/?at=${at}&full`, { timeout: 150000 }); await p.waitForFunction(() => window.ready && window.game?.world?.island, null, { timeout: 150000 }); await p.waitForTimeout(1500)
console.log(await p.evaluate(() => {
  const w = window.game.world, lines = []; for (const i of [0, 1, 16, 17, 18, 19, 20]) { const l = w.lot(i), o = w.places[i].group.children[1], pos = o.geometry.getAttribute('position'); let lo = 1e9, hi = -1e9, at = 0; const e = o.matrixWorld.elements; for (let j = 0; j < pos.count; j++) { const Y = e[1] * pos.getX(j) + e[5] * pos.getY(j) + e[9] * pos.getZ(j) + e[13]; if (Y < lo) lo = Y; if (Y > hi) { hi = Y; at = j } }
    lines.push([i, w.island.lots[i].id, 's0 ' + l.s0.toFixed(1), 'y ' + l.y.toFixed(2), 'geometry y', lo.toFixed(1), hi.toFixed(1), 'visible ' + w.places[i].group.visible, Object.entries(l).filter(([, v]) => typeof v === 'number').map(([k, v]) => k + '=' + v.toFixed(2)).join(' ')].join(' | ')) }
  // which of them reach up to the deck, within 7 m of the middle of the boat
  const F = [43.55, 60.01, -5.19], o = w.places[18].group.children[1], pos = o.geometry.getAttribute('position'), e = o.matrixWorld.elements, cells = new Map(); for (let j = 0; j < pos.count; j++) { const x = pos.getX(j), y = pos.getY(j), z = pos.getZ(j), X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; if (Y > 57) { const k = Math.round(X) + ',' + Math.round(Z), b = cells.get(k) ?? [0, 1e9, -1e9]; b[0]++; b[1] = Math.min(b[1], Y); b[2] = Math.max(b[2], Y); cells.set(k, b) } }
  lines.push([...cells].map(([k, b]) => k + ':' + b[0] + ':' + b[1].toFixed(1) + '..' + b[2].toFixed(1)).join('  ')); lines.push('camera ' + w.camera.position.toArray().map(v => v.toFixed(1)).join(',')); return lines.join('\n')
}))
await b.close()
