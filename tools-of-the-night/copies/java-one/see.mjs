// node .cache/see.mjs <sheet> 66-x/floor0 66-x/floor1+fill …  : the writing step of each on the bench, photographed. '+open' plays the small game's first screen, '+fill' fills an answer, '+run' lights it too, '+night2' looks at the second night.
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
const [sheet, ...what] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const shots = []
for (const w of what) {
  const [at, ...how] = w.split('+')
  const [id, step] = at.split('/')
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
  p.on('pageerror', e => console.log(w, 'pageerror', e.message))
  p.on('console', m => { if (m.type() === 'error') console.log(w, 'error', m.text().slice(0, 200)) })
  await p.goto(`http://127.0.0.1:4185/dev/floor.html?id=${id}&step=${step}${how.includes('open') ? '' : '&write'}${how.includes('fill') || how.includes('run') || how.some(h => /^t\d+$/.test(h)) ? '&fill' : ''}`)
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 }).catch(() => console.log(w, 'not ready'))
  await p.waitForTimeout(how.includes('open') ? 9000 : 3000)
  const mid = how.find(h => /^t\d+$/.test(h))
  if (how.includes('run') || mid) { await p.keyboard.press('Meta+Enter'); await p.waitForTimeout(mid ? Number(mid.slice(1)) * 100 : 12000) }
  const f = `.cache/deep/see-${w.replace(/[/+]/g, '-')}.png`
  await p.screenshot({ path: f }); shots.push(f)
  await p.close()
}
await b.close()
execFileSync('python3', ['-c', `
from PIL import Image
import sys
fs=sys.argv[2:]
n=2 if len(fs)<5 else 3
w,h=(1366,768) if len(fs)==1 else (1000,562) if n==2 else (800,450)
n=min(n,len(fs))
W=Image.new('RGB',(w*n,h*((len(fs)+n-1)//n)))
for i,f in enumerate(fs):
    W.paste(Image.open(f).convert('RGB').resize((w,h)),((i%n)*w,(i//n)*h))
W.save(sys.argv[1],quality=86)
`, sheet, ...shots])
console.log(sheet)
