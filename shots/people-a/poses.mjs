// One person of the street in every pose, as one sheet.   node poses.mjs <out.png> <their seed, 220 for the tall dancer> [pose,pose,...] [seconds]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { execFileSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
const [out, who = '1', list = 'idle,talk,point,wave,cheer,work,cold,think,dance,startle,lean,beckon,signal,crouch,leap,sit,asleep,carry', sec = '1.6'] = process.argv.slice(2), base = process.env.URL || 'http://127.0.0.1:4174/'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 420, height: 480 }, deviceScaleFactor: 1 }); page.on('pageerror', e => console.log('error in the page:', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&at=65-first`, { waitUntil: 'domcontentloaded', timeout: 120000 }); await page.waitForFunction(() => window.tick, null, { timeout: 120000 }); await page.addStyleTag({ content: '.talk,.bubble,.hint,.name{display:none!important}' })
const dir = out.replace(/\.png$/, ''); mkdirSync(dir, { recursive: true }); const all = list.split(',')
for (const pose of all) {
  await page.evaluate(([who, pose, sec]) => {
    const w = game.world; w.put(w.lot(+(window.LOT ?? 3)).s); for (let k = 0; k < 6; k++) tick(1 / 30); const f = w.folk.find(x => x.seed === +who); if (!window.held) { window.held = true; const was = f.update.bind(f); f.update = dt => { f.pose = window.pose; f.look = null; f.pace = 0; was(dt) } } window.pose = pose
    for (let k = 0; k < Math.round(sec * 30); k++) tick(1 / 30)
    const v = (x, y, z) => { const q = w.now.eye.clone(); q.set(x, y, z); return q }, a = Math.atan2(w.camera.position.x - f.at.x, w.camera.position.z - f.at.z), h = f.tall * 0.55, far = f.tall * 2.1
    w.go({ k: 'still', pose: { eye: v(f.at.x + Math.sin(a) * far, f.at.y + h + 0.2, f.at.z + Math.cos(a) * far), look: v(f.at.x, f.at.y + h, f.at.z), fov: 36 } }, 0.001); for (let k = 0; k < 6; k++) tick(1 / 30)
  }, [who, pose, +sec]); await page.screenshot({ path: `${dir}/${pose}.png` }); await page.evaluate(() => game.world.go({ k: 'walk' }, 0.001))
}
await b.close()
execFileSync('python3', ['-c', `
from PIL import Image, ImageDraw
import sys
d,o,names=sys.argv[1],sys.argv[2],sys.argv[3].split(',');W=min(9,len(names));w,h=266,304;s=Image.new('RGB',(W*w,((len(names)+W-1)//W)*h));g=ImageDraw.Draw(s)
for k,n in enumerate(names):
    x,y=(k%W)*w,(k//W)*h; s.paste(Image.open(f'{d}/{n}.png').convert('RGB').resize((w,h),3),(x,y)); g.text((x+6,y+6),n,fill=(255,255,255))
s.save(o)`, dir, out, list]); console.log(out)
