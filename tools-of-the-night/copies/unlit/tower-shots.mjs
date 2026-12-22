// The Radio Tower on her plain background, 1600 x 1280, for the judges. node .cache/tower-shots.mjs <outdir> [light ...]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [out, ...rest] = process.argv.slice(2), extra = rest.filter(a => a.includes('=')).map(a => '&' + a).join(''), lights = rest.filter(a => !a.includes('=')); mkdirSync(out, { recursive: true })
const views = {
  whole: { eye: [9, 9, 31.5], look: [.1, 8.35, 0], fov: 33 },
  front: { eye: [0, 7.5, 28], look: [0, 7.4, 0], fov: 35 },
  above: { eye: [-9, 19, 22], look: [0, 6.6, 0], fov: 35 },
  door: { eye: [6.5, 3.2, 12.5], look: [1.2, 2.7, 0], fov: 35 },
  keys: { eye: [-5.5, 5.6, 11.5], look: [-1.2, 5.0, 0], fov: 35 },
  top: { eye: [5, 11.5, 13], look: [0, 10.3, 0], fov: 35 },
}
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1600, height: 1280 }, deviceScaleFactor: 1 })
p.on('pageerror', e => console.log('page error', String(e).slice(0, 200)))
for (const l of lights.length ? lights : ['lit']) for (const [n, v] of Object.entries(views)) {
  await p.goto(`http://127.0.0.1:${process.env.PORT ?? 4187}/dev/paint.html?what=tower&${l === 'lit' ? 'bg=plain' : 'bg=20264a'}&dpr=1&light=${l}&eye=${v.eye}&look=${v.look}&fov=${v.fov}${extra}`)
  await p.waitForFunction(() => window.ready, null, { timeout: 25000 }).catch(() => console.log('no ready sign', l, n)); await p.waitForTimeout(400)
  await p.screenshot({ path: `${out}/${l}-${n}.png` })
}
await b.close(); console.log('done')
