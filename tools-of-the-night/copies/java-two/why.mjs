import { browser, done } from './one.mjs'
const [id = '66-network', step = 'floor0'] = process.argv.slice(2), b = await browser(), p = await b.newPage({ viewport: { width: 1366, height: 768 } }), t0 = Date.now(), at = () => Math.round((Date.now() - t0) / 1000) + ' s'
p.on('pageerror', e => console.log(at(), 'pageerror', e.message.slice(0, 300), (e.stack ?? '').split('\n').slice(1, 5).join(' | ').slice(0, 500)))
p.on('console', m => { if (m.type() !== 'debug') console.log(at(), m.type(), m.text().slice(0, 300)) })
await p.goto(`http://127.0.0.1:4186/dev/floor.html?id=${id}&step=${step}&fill&write`, { timeout: 180000 })
await p.waitForFunction(() => window.ready, null, { timeout: 180000 }); console.log(at(), 'ready')
await p.waitForTimeout(2200); await p.keyboard.press('Meta+Enter')
for (let k = 0; k < 9; k++) { await p.waitForTimeout(3000); console.log(at(), await p.evaluate(() => { const s = window.floor?.stage ?? window.stage, q = s?.picture; return JSON.stringify({ how: window.how, keys: Object.keys(window).filter(k => /floor|stage|game/.test(k)), pic: q && { i: q.i, n: q.moments.length, clock: Math.round(q.clock), down: Math.round(q.down), raf: q.raf, trips: [...q.bodies].filter(([, b]) => b.trip || b.next).map(([k]) => k), sparks: q.sparks.size, up: q.up }, fast: s?.flame?.speed, text: document.body.innerText.slice(-90) }) })) }
await p.screenshot({ path: new URL('./shots/why.jpg', import.meta.url).pathname, type: 'jpeg', quality: 80 })
await done()
