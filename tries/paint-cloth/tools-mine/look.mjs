// Pictures of the tower from my table (4191), one file per view, 1600 x 1280.
//   node tools-mine/look.mjs <outdir> [show=paint] [light=dark] name=ex,ey,ez,lx,ly,lz[,fov] ...    without views: the six the judges get
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [out, ...rest] = process.argv.slice(2), own = [], extra = []; let light = 'lit'; mkdirSync(out, { recursive: true })
for (const a of rest) { const [k, v] = a.split('='), n = (v ?? '').split(',').map(Number); if (k === 'light') light = v; else if (n.length >= 6 && n.every(x => !Number.isNaN(x))) own.push([k, n]); else extra.push('&' + a) }
const six = { front: [0, 7.5, 28, 0, 7.4, 0, 35], door: [6.5, 3.2, 12.5, 1.2, 2.7, 0, 35], keys: [-5.5, 5.6, 11.5, -1.2, 5, 0, 35], top: [5, 11.5, 13, 0, 10.3, 0, 35] }
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1600, height: 1280 }, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('page error', String(e).slice(0, 300)))
for (const [n, v] of own.length ? own : Object.entries(six)) {
  await p.goto(`http://127.0.0.1:${process.env.PORT ?? 4191}/dev/paint.html?what=${process.env.WHAT ?? "tower"}&${light === 'lit' ? 'bg=plain' : 'bg=20264a'}&dpr=1&without=^gull&light=${light}&eye=${v.slice(0, 3)}&look=${v.slice(3, 6)}&fov=${v[6] ?? 35}${extra.join('')}`)
  await p.waitForFunction(() => window.ready, null, { timeout: 40000 }).catch(() => console.log('no ready sign', n)); await p.waitForTimeout(400); await p.screenshot({ path: `${out}/${n}.png` })
}
await b.close()
