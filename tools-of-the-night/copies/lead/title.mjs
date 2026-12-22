// The first picture of the packed game, in real time like Mo sees it: node title.mjs <out prefix> <w> <h>
import { chromium } from 'playwright'
const [out, w = '1600', h = '900'] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } })
p.on('pageerror', e => console.log('ERROR', e.message.slice(0, 200)))
const t0 = Date.now(); await p.goto('file:///Users/yaseenmo/Developer/unlit/dist/UNLIT.html'); await p.waitForFunction('window.ready', null, { timeout: 120000 }); console.log('ready after', Date.now() - t0, 'ms')
await p.waitForTimeout(4000); await p.screenshot({ path: `${out}-1.png` })
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}-2.png` })
await p.keyboard.press('Enter'); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}-3.png` })
await p.keyboard.press('Escape'); await p.waitForTimeout(2000); await p.screenshot({ path: `${out}-4.png` })
await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(1200); await p.keyboard.press('Enter'); for (let i = 0; i < 6; i++) { await p.waitForTimeout(700); await p.screenshot({ path: `${out}-go${i}.png` }) }
await b.close()
