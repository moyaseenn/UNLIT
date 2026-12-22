// node .cache/pic.mjs 66-trees floor0 '{"as":"tree","of":"tree","lit":"seen"}' [every ms] [how many]   plays the right answer with a picture and puts what you see on one sheet
import { chromium } from 'playwright'
import { readFileSync, writeFileSync } from 'node:fs'
const [id, step, picture, every = '700', many = '9', extra = '&fill&write'] = process.argv.slice(2)
const dir = new URL('./shots/', import.meta.url).pathname
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
p.on('pageerror', e => console.log('pageerror', e.message.slice(0, 300)))
await p.goto(`http://127.0.0.1:4186/dev/floor.html?id=${id}&step=${step}${extra}${picture && picture !== '-' ? '&picture=' + encodeURIComponent(picture) : ''}`)
await p.waitForFunction(() => window.ready, null, { timeout: 60000 }).catch(() => console.log('not ready'))
await p.waitForTimeout(1500)
const shots = []
const shot = async n => { const f = `${dir}p-${id}-${step}-${n}.jpg`; await p.screenshot({ path: f, type: 'jpeg', quality: 80 }); shots.push(f) }
await shot('a')
if (extra.includes('write')) await p.keyboard.press('Meta+Enter')
for (let i = 0; i < Number(many) - 1; i++) { await p.waitForTimeout(Number(every)); await shot(i) }
console.log(await p.evaluate(() => window.how ?? 'not yet'))
const q = await b.newPage({ viewport: { width: 1920, height: 100 } })
await q.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;background:#fff">${shots.map(s => `<img src="data:image/jpeg;base64,${readFileSync(s).toString('base64')}" style="width:100%;display:block">`).join('')}`)
await q.waitForTimeout(500)
await q.screenshot({ path: `${dir}pic-${id}-${step}.jpg`, type: 'jpeg', quality: 84, fullPage: true })
await b.close()
