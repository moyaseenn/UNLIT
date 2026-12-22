import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
p.on('pageerror', e => console.log('ERR', e.message.slice(0, 400)))
p.on('console', m => console.log(m.type(), m.text().slice(0, 300)))
p.on('requestfailed', r => console.log('FAILED', r.url(), r.failure()?.errorText))
p.on('response', r => { if (r.status() >= 400) console.log(r.status(), r.url()) })
const t = Date.now()
await p.goto((process.argv[2] ?? 'http://127.0.0.1:4176') + '/?at=65-strings')
for (let i = 0; i < 20; i++) { const s = await p.evaluate(() => ({ ready: window.ready, game: !!window.game, scene: window.game?.scene, busy: window.game?.busy, isl: window.game?.world?.island?.id, x: window.game?.world?.body?.x })); console.log(((Date.now() - t) / 1000).toFixed(1), JSON.stringify(s)); if (i > 5) break; await new Promise(r => setTimeout(r, 700)) }
await p.screenshot({ path: '/private/tmp/claude-501/s/257038339302/scratchpad/w1.png' })
await b.close()
