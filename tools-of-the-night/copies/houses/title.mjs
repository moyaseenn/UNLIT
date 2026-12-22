// The title as somebody new sees it, after some seconds of real time.   node .cache/title.mjs <out.jpg>
import { chromium } from 'playwright'
const [out] = process.argv.slice(2), port = process.env.PORT ?? 4175, b = await chromium.launch({ args: ['--use-angle=metal'] }), x = await b.newContext({ viewport: { width: 1366, height: 768 } }), p = await x.newPage(); p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000)
p.on('pageerror', e => console.log('page error:', e.message)); await p.goto(`http://127.0.0.1:${port}/`); await p.waitForFunction(() => window.game && game.titling, null, { timeout: 200000 }).catch(() => console.log('no title')); await p.waitForTimeout(9000); await p.screenshot({ path: out, type: 'jpeg', quality: 90 }); console.log(out); await b.close()
