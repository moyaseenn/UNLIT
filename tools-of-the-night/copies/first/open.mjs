// node .cache/open.mjs <out folder> <w> <h> [lamp]  : the opening from the first step to Nura's door, with real keys and the clock in our hand. "lamp": only until the last lamp burns
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, more = ''] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: +W, height: +H } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 500))); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
await p.goto(`http://127.0.0.1:${port}/?full&film&go`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.ready && window.tick && window.game?.world?.island', null, { timeout: 240000 })
let t = 0, k = 0
const T = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(3) } t += n / 60 }
const shot = async name => p.screenshot({ path: `${out}/${String(k++).padStart(3, '0')}-${name}-${t.toFixed(1)}.jpg`, quality: 88, type: 'jpeg' })
const say = () => p.evaluate(() => { const g = window.game, w = g.world, b = w.body, i = w.island.lots.findIndex(l => l.id === 'pier-5'), l = w.lot(i), f = w.places[i]?.lift; return { x: +(b.x - l.s).toFixed(1), y: +(b.y - l.y).toFixed(1), high: f ? +f.high.toFixed(2) : null, talk: g.guide.talk.on ? g.guide.talk.text : '', scene: g.scene, dark: w.level(i) === 0, last: !!g.last?.lamp?.on, key: !!g.hints.box('last')?.width, way: !!g.hints.box('way')?.width, door: !!g.hints.box('door')?.width } })
await T(60); await shot('start')
await p.keyboard.down('ArrowRight'); let q
for (let i = 0; i < 90; i++) { await T(15); q = await say(); if (i % 4 === 0 && q.x < -11) await shot('run'); if (q.x > -11) await shot('keeper'); if (q.high > 0.02) break }
await p.keyboard.up('ArrowRight'); console.log('lift starts', t.toFixed(1), JSON.stringify(q))
for (let i = 0; i < 60; i++) { await T(15); await shot('ride'); q = await say(); if (q.key) break }
console.log('key', t.toFixed(1), JSON.stringify(q)); await T(30); await shot('key'); await p.keyboard.press('Enter')
for (let i = 0; i < 16; i++) { await T(10); await shot('lamp') } console.log('lamp', t.toFixed(1), JSON.stringify(await say()))
if (more !== 'lamp') {
for (let i = 0; i < 60; i++) { await T(24); await shot('moths'); q = await say(); if (q.dark) break } console.log('dark', t.toFixed(1), JSON.stringify(q))
for (let i = 0; i < 30; i++) { await T(12); await shot('after'); q = await say(); if (q.way && i > 20) break } console.log('key to her', t.toFixed(1), JSON.stringify(q))
await p.keyboard.down('ArrowRight'); for (let i = 0; i < 40; i++) { await T(12); await shot('walk'); q = await say(); if (q.door) break } await p.keyboard.up('ArrowRight'); console.log('door', t.toFixed(1), JSON.stringify(q))
for (let i = 0; i < 8; i++) { await T(18); await shot('hello') } console.log('hello', JSON.stringify(await say()))
}
await b.close(); console.log('done')
