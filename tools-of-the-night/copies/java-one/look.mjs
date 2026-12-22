// node .cache/look.mjs 67-text … : every step of a house on the bench, filled with an answer, run, and photographed. One sheet per house.
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const steps = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2']
for (const id of process.argv.slice(2)) {
  const shots = []
  const one = async (step, mode) => {
    const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
    p.on('pageerror', e => console.log(id, step, 'pageerror', e.message))
    p.on('console', m => { if (m.type() === 'error') console.log(id, step, 'error', m.text().slice(0, 200)) })
    await p.goto(`http://127.0.0.1:4185/dev/floor.html?id=${id}&step=${step}${mode}`)
    await p.waitForFunction(() => window.ready, null, { timeout: 90000 }).catch(e => console.log(id, step, 'not ready'))
    if (!mode) { await p.waitForTimeout(9000); const f = `.cache/houses/${id}-${step}-open.png`; await p.screenshot({ path: f }); shots.push(f) }
    else {
      await p.waitForTimeout(3500); const f = `.cache/houses/${id}-${step}-code.png`; await p.screenshot({ path: f }); shots.push(f)
      await p.keyboard.press('Meta+Enter'); await p.waitForTimeout(13000)
      const g = `.cache/houses/${id}-${step}-end.png`; await p.screenshot({ path: g }); shots.push(g)
    }
    await p.close()
  }
  for (const s of ['floor0', 'floor1', 'floor2']) await one(s, '')
  for (const s of steps) await one(s, '&write&fill')
  execFileSync('python3', ['-c', `
from PIL import Image
import sys
fs=sys.argv[2:]
W=Image.new('RGB',(683*4,384*((len(fs)+4)//4)))
for i,f in enumerate(fs):
    j=i if i<3 else i+1
    W.paste(Image.open(f).convert('RGB').resize((683,384)),((j%4)*683,(j//4)*384))
W.save(sys.argv[1],quality=82)
`, `.cache/houses/${id}-sheet.jpg`, ...shots])
  console.log(id, 'sheet ready')
}
await b.close()
