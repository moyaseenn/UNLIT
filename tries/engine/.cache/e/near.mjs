// which pieces of the tower lie near a place: node near.mjs x y r
import { chromium } from 'playwright'
const [x, y, r = .3] = process.argv.slice(2).map(Number)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage(); p.on('pageerror', e => console.log(String(e).slice(0, 200)))
await p.goto('http://127.0.0.1:4187/dev/paint.html?what=tower&hold'); await p.waitForFunction(() => window.ready)
console.log(await p.evaluate(async ([x, y, r]) => { const k = await import('/@fs/Users/yaseenmo/Developer/unlit-try/tower/tower/src/kit.ts').then ? null : null; return '' }, [x, y, r]).catch(e => String(e).slice(0, 100)))
await b.close()
