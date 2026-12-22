import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 450 } })
const open = new Set(); p.on('request', r => open.add(r.url())); p.on('requestfinished', r => open.delete(r.url())); p.on('requestfailed', r => { console.log('failed', r.url(), r.failure()?.errorText); open.delete(r.url()) })
p.on('console', m => console.log(m.type(), m.text().slice(0, 300))); p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto('http://127.0.0.1:4187/dev/paint.html?hold&what=plank'); await p.waitForFunction(() => window.ready); open.clear()
const F = process.argv[2] ?? '/@fs/Users/yaseenmo/Developer/unlit-try/tower/tower/src/kit.ts'
const r = await Promise.race([p.evaluate(f => import(f).then(m => Object.keys(m).slice(0, 6).join()), F).catch(e => 'error ' + e.message.slice(0, 600)), new Promise(r => setTimeout(() => r('hangs'), 6000))]); console.log(r); console.log('still open:', [...open])
await b.close(); process.exit(0)
