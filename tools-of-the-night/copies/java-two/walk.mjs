// node .cache/walk.mjs 67-a 67-b …   plays every light with the right answer in one browser, looks at every opener, and puts the pictures of a house on one sheet
import { browser, done } from './one.mjs'
import { readFileSync } from 'node:fs'
const ids = process.argv.slice(2).filter(a => !a.startsWith('-')), only = process.argv.find(a => a.startsWith('--only='))?.slice(7).split(',')
const base = 'http://127.0.0.1:4186/dev/floor.html', dir = new URL('./shots/', import.meta.url).pathname
const steps = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2'].filter(s => !only || only.includes(s))
const b = await browser()
const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } })
const t0 = Date.now()
for (const id of ids) {
  const shots = []
  const open = async (step, extra) => {
    const p = await ctx.newPage()
    p.on('pageerror', e => console.log(id, step, 'pageerror', e.message.slice(0, 200)))
    await p.goto(`${base}?id=${id}&step=${step}${extra}`, { timeout: 180000 }).catch(e => console.log(id, step, 'goto', String(e).slice(0, 80)))
    await p.waitForFunction(() => window.ready, null, { timeout: 180000 }).catch(e => console.log(id, step, 'not ready'))
    return p
  }
  const shot = async (p, name) => { await p.screenshot({ path: `${dir}w-${id}-${name}.jpg`, type: 'jpeg', quality: 82, timeout: 120000 }); shots.push(`w-${id}-${name}.jpg`) }
  for (const step of steps) {
    if (step.startsWith('floor')) { const p = await open(step, ''); await p.waitForTimeout(3200); await shot(p, step + '-open'); await p.close() }
    const p = await open(step, '&fill&write')
    const text = () => p.evaluate(() => document.body.innerText)
    for (let k = 0; k < 60 && !(await text()).includes('Light it'); k++) await p.waitForTimeout(400)
    await p.waitForTimeout(2600)
    await shot(p, step + '-write')
    let began = false
    for (let k = 0; k < 5 && !began; k++) { await p.keyboard.press('Meta+Enter'); for (let j = 0; j < 8 && !began; j++) { await p.waitForTimeout(500); began = !(await text()).includes('Light it') } }
    if (!began) { console.log(id, step, 'the run never began'); await shot(p, step + '-stuck'); await p.close(); continue }
    const t1 = Date.now()
    const hurry = setInterval(() => { p.keyboard.press('Space').catch(() => {}); p.evaluate(() => document.body.innerText.includes('Go on')).then(y => y && p.keyboard.press('Enter'), () => {}) }, 2500)
    const how = await p.waitForFunction(() => window.how || (document.body.innerText.includes('Climb it') ? 'lit' : ''), null, { timeout: 150000 }).then(h => h.jsonValue(), () => 'NOT LIT')
    clearInterval(hurry)
    if (how === 'NOT LIT') await shot(p, step + '-stuck')
    console.log(id, step, how, Math.round((Date.now() - t1) / 1000) + ' s')
    await p.close()
  }
  const p = await b.newPage({ viewport: { width: 1640, height: 100 } })
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#fff">${shots.map(s => `<div style="font:14px sans-serif">${s} <img src="data:image/jpeg;base64,${readFileSync(dir + s).toString('base64')}" style="width:100%;display:block"></div>`).join('')}`)
  await p.waitForTimeout(1500)
  await p.screenshot({ path: `${dir}sheet-${id}.jpg`, type: 'jpeg', quality: 80, fullPage: true })
  await p.close()
}
console.log(Math.round((Date.now() - t0) / 1000) + ' s')
await done()
