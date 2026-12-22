import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('error:', e.message, (e.stack ?? '').split('\n').slice(0, 3).join(' | ')))
  await p.addInitScript({ path: 'tools/watch/clock.js' }); await p.addInitScript({ path: 'tools/watch/ears.js' })
  await p.goto('http://localhost:4184/?film&at=65-strings', { timeout: 180000 }); console.log('after goto', await p.evaluate(() => [typeof window.heard, typeof window.film]))
  await p.waitForFunction(() => window.tick && window.sound, null, { timeout: 180000 }); console.log('ready', await p.evaluate(() => [typeof window.heard, typeof window.film, Object.keys(window).filter(k => /hear|film/.test(k)).join()]))
} finally { await b.close() }
