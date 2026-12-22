// Films what somebody sees after the double click, until the title stands: when the lantern is there, how the flame grows, and how it hands over to the town.
//   node tools/watch/first.mjs dist/UNLIT.html .cache/first [1366x768]     writes one picture for every change, named after its time in ms, and says what came when
import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
const [file = 'dist/UNLIT.html', out = '.cache/first', size = '1366x768'] = process.argv.slice(2), [width, height] = size.split('x').map(Number), where = /^https?:/.test(file) ? file : 'file://' + resolve(file)
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const c = await b.newContext({ viewport: { width, height } }), p = await c.newPage(), cdp = await c.newCDPSession(p), shots = []; p.on('pageerror', e => console.log('error', e.message))
  cdp.on('Page.screencastFrame', f => { shots.push([f.metadata.timestamp * 1000, f.data]); void cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => 0) })
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70 }); const t0 = Date.now(); await p.goto(where, { waitUntil: 'commit', timeout: 120000 })
  await p.waitForFunction(() => window.ready && !document.getElementById('first'), null, { timeout: 240000, polling: 200 }); await p.waitForTimeout(3000)
  const at = await p.evaluate(() => ({ from: performance.timeOrigin, paint: performance.getEntriesByType('paint').map(e => `${e.name} ${Math.round(e.startTime)}`), marks: performance.getEntriesByType('mark').map(e => `${e.name} ${Math.round(e.startTime)}`), read: Math.round(performance.getEntriesByType('navigation')[0].domInteractive) }))
  await cdp.send('Page.stopScreencast').catch(() => 0); console.log(`${shots.length} pictures. The file was read after ${at.read} ms.`, at.paint.join(', '), '|', at.marks.join(', '))
  for (const [t, d] of shots) writeFileSync(`${out}/${String(Math.round(t - t0)).padStart(6, '0')}.jpg`, Buffer.from(d, 'base64'))
} finally { await b.close() }
