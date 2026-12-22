// How long the title takes: the same file with and without something in it, in turns, so both get the same Mac.
//   node opening.mjs <rounds> <file.html> [<file.html> ...]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { basename } from 'node:path'
const [rounds, ...files] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), all = Object.fromEntries(files.map(f => [f, []]))
for (let r = 0; r < +rounds; r++) for (const f of r % 2 ? [...files].reverse() : files) {
  const c = await b.newContext({ viewport: { width: 1280, height: 720 } }), p = await c.newPage()
  await p.addInitScript(() => { window.long = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.long.push([e.startTime, e.duration]) }).observe({ type: 'longtask', buffered: true }) })
  await p.goto(`file://${f}`, { timeout: 120000, waitUntil: 'commit' }); await p.waitForFunction(() => window.ready, null, { timeout: 120000, polling: 50 }); const ready = await p.evaluate(() => performance.now())
  await p.waitForFunction(() => window.game?.world?.places?.filter(Boolean).length > 1, null, { timeout: 60000, polling: 50 }).catch(() => {}); const street = await p.evaluate(() => performance.now()); await p.waitForTimeout(6000)
  const m = await p.evaluate(ready => { const n = performance.getEntriesByType('navigation')[0]; return { dom: n.domContentLoadedEventEnd, long: window.long.filter(l => l[0] < ready).reduce((s, l) => s + l[1], 0), after: window.long.filter(l => l[0] >= ready).reduce((s, l) => s + l[1], 0), worst: Math.max(0, ...window.long.filter(l => l[0] >= ready).map(l => l[1])), tags: document.querySelectorAll('script[type="unlit/asset"]').length } }, ready)
  all[f].push({ ready, street, ...m }); console.log(r, basename(f).padEnd(26), `dom ${m.dom | 0}  ready ${ready | 0}  street ${street | 0}  busy before ${m.long | 0}  after ${m.after | 0} (worst ${m.worst | 0})`); await c.close()
}
await b.close(); const mid = l => [...l].sort((a, b) => a - b)[l.length >> 1] | 0
for (const f of files) console.log('MIDDLE', basename(f).padEnd(26), ['dom', 'ready', 'street', 'long', 'after', 'worst'].map(k => `${k} ${mid(all[f].map(x => x[k]))}`).join('  '))
