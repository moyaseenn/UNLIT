// node .cache/hands.mjs <out> <who list> <poses list> [extra]   both hands of everybody close by: left, right, left, right ...
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
const [out, who, poses, extra = '', dist = '0.95', size = '420', fine = '2.5'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), S = +size
const p = await b.newPage({ viewport: { width: S, height: S }, deviceScaleFactor: 1 })
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 600)) }); p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(`http://127.0.0.1:4170/dev/folk.html?who=${who}&poses=${poses}&fine=${fine}&gap=3&yaw=0.3&t=90&cy=1.1${extra}`)
await p.waitForFunction(() => window.ready, null, { timeout: 15000 })
const n = await p.evaluate(() => window.dolls.length), files = []
for (let i = 0; i < n; i++) for (const h of [0, 1]) {
  await p.evaluate(([i, h, d]) => { const w = window.dolls[i], q = w.rig.apply(15 + h, w.rig.at[15 + h]), c = Math.cos(w.yaw), s = Math.sin(w.yaw), X = w.x + q[0] * c + q[2] * s, Z = -q[0] * s + q[2] * c; window.eye.x = X; window.eye.y = q[1] + 0.05; window.eye.ay = q[1]; window.eye.z = Z + d; window.camera.position.set(X, q[1] + 0.05, 100 + Z + d); window.draw() }, [i, h, +dist])
  const f = `.cache/${out}-${i}-${h}.png`; await p.screenshot({ path: f }); files.push(f)
}
await b.close()
execFileSync('python3', ['-c', `
import sys, os
from PIL import Image
f=sys.argv[2:]; c=min(4,len(f)); r=(len(f)+c-1)//c; S=Image.open(f[0]).size[0]; o=Image.new('RGB',(c*S,r*S))
for i,x in enumerate(f): o.paste(Image.open(x),((i%c)*S,(i//c)*S)); os.remove(x)
o.save(sys.argv[1])`, `.cache/${out}.png`, ...files])
