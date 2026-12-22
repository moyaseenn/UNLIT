// How long the file takes until it can be played, and what the console says.
import { chromium } from 'playwright'
const [url, out] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
const t0 = Date.now(); p.on('console', m => { if (m.type() !== 'log') console.log(((Date.now() - t0) / 1000).toFixed(1), m.type(), m.text().slice(0, 200)) }); p.on('pageerror', e => console.log('ERROR', String(e).slice(0, 300)))
await p.goto(url); console.log('loaded', (Date.now() - t0) / 1000)
try { await p.waitForFunction('window.ready', null, { timeout: 60000 }); console.log('ready', (Date.now() - t0) / 1000) } catch { console.log('NOT ready after 60 s') }
await p.waitForTimeout(1500); await p.screenshot({ path: out }); await b.close()
