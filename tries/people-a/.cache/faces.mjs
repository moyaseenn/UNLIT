// node .cache/faces.mjs <out> <who list> <poses list> [extra query] [distance] [size]   heads close by, one tile each, into .cache/<out>.png
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
const [out, who, poses, extra = '', dist = '1.25', size = '600'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), S = +size
const p = await b.newPage({ viewport: { width: S, height: S }, deviceScaleFactor: 1 })
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type(), m.text().slice(0, 600)) }); p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(`http://127.0.0.1:4170/dev/folk.html?who=${who}&poses=${poses}&fine=2.5&gap=3&yaw=0.35&t=60${extra}`)
await p.waitForFunction(() => window.ready, null, { timeout: 15000 })
const n = await p.evaluate(() => window.dolls.length), files = []
for (let i = 0; i < n; i++) {
  await p.evaluate(([i, d]) => { const w = window.dolls[i], s = w.d.sizes; window.eye.x = w.x + Math.sin(w.yaw) * s.skull[2]; window.eye.y = s.skull[1] + 0.02; window.eye.ay = s.skull[1] - 0.02; window.eye.z = d * (s.face / 0.17) * 1.0 + 0.2; window.step(50) }, [i, +dist])
  const f = `.cache/${out}-${i}.png`; await p.screenshot({ path: f }); files.push(f)
}
await b.close()
execFileSync('python3', ['-c', `
import sys, os
from PIL import Image
f=sys.argv[2:]; c=min(3,len(f)); r=(len(f)+c-1)//c; S=Image.open(f[0]).size[0]; o=Image.new('RGB',(c*S,r*S))
for i,x in enumerate(f): o.paste(Image.open(x),((i%c)*S,(i//c)*S)); os.remove(x)
o.save(sys.argv[1])`, `.cache/${out}.png`, ...files])
