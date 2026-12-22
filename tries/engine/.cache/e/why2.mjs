import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 800, height: 450 } })
p.on('console', m => console.log(m.type(), m.text().slice(0, 300))); p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto('http://127.0.0.1:4187/dev/paint.html?hold&what=plank'); await p.waitForFunction(() => window.ready)
const F = '/@fs/Users/yaseenmo/Developer/unlit-try/tower/tower/src/'
for (const f of [F + 'kit.ts', F + 'forms.ts', F + 'tower.ts', '/dev/paint-tower.ts']) { const t = Date.now(); const r = await Promise.race([p.evaluate(f => import(f).then(m => Object.keys(m).slice(0, 6).join()), f).catch(e => 'error ' + e.message.slice(0, 600)), new Promise(r => setTimeout(() => r('hangs'), 9000))]); console.log(f, Date.now() - t, 'ms', r); if (r === 'hangs') break }
await b.close(); process.exit(0)
