// Opens a web page and photographs it, to look at pictures in an article. node .cache/page.mjs <out prefix> <url> [scrolls] [width] [height]
import { chromium } from 'playwright'
const [out, url, n = '3', w = '1280', h = '1500'] = process.argv.slice(2)
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: Number(w), height: Number(h) } })
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(e => console.log('goto:', e.message.split('\n')[0]))
await p.waitForTimeout(3500)
const imgs = await p.evaluate(() => [...document.images].filter(i => i.naturalWidth > 400 || i.width > 300).map(i => i.currentSrc || i.src).slice(0, 80))
console.log(imgs.length, 'pictures'); for (const u of imgs.slice(0, 60)) console.log(u.slice(0, 260))
for (let i = 0; i < Number(n); i++) { await p.screenshot({ path: `${out}-${i}.png` }); await p.mouse.wheel(0, Number(h) - 100); await p.waitForTimeout(1500) }
await b.close()
