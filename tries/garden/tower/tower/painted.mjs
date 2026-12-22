// A picture of the tower in the game's own renderer (engine's bench page on 4187, read only; it takes RULES, MARKS and LAMPS from src/paint.ts by itself). Usage:
//   node tower/painted.mjs out.png "light=lit&cam=game" [w h] [x,y,w,h] [scale]
import { chromium } from 'playwright'
const [out, q = 'light=lit', w = 1600, h = 900, crop, k = 1] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +k })
p.on('pageerror', e => { console.log('page error', String(e).slice(0, 300)); process.exit(1) }); p.on('console', m => { if (m.type() === 'error') console.log('error', m.text().slice(0, 300)) })
await p.goto('http://127.0.0.1:4187/dev/paint.html?what=tower&' + q); await p.waitForFunction(() => window.ready, null, { timeout: 25000 }).catch(() => console.log('no ready sign, waited 25 s')); await p.waitForTimeout(500)
await p.screenshot({ path: out, ...(crop ? { clip: (([x, y, w, h]) => ({ x, y, width: w, height: h }))(crop.split(',').map(Number)) } : {}) }); await b.close()
