// node .cache/snaps.mjs 66-a 66-b …   opens every light twice (the small game, then the wire with the right answer on it) and puts the pictures of a house on one sheet. Plays nothing, so it is quick.
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const ids = process.argv.slice(2).filter(a => !a.startsWith('-')), only = process.argv.find(a => a.startsWith('--only='))?.slice(7).split(',')
const [W, H] = (process.argv.find(a => a.startsWith('--size='))?.slice(7) ?? '1280x720').split('x').map(Number)
const base = 'http://127.0.0.1:4186/dev/floor.html', dir = new URL('./shots/', import.meta.url).pathname
const steps = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2'].filter(s => !only || only.includes(s))
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const t0 = Date.now()
for (const id of ids) {
  const shots = []
  for (const step of steps) for (const extra of step.startsWith('floor') ? ['', '&fill&write'] : ['&fill&write']) {
    const p = await b.newPage({ viewport: { width: W, height: H } })
    p.on('pageerror', e => console.log(id, step, 'pageerror', e.message.slice(0, 200)))
    await p.goto(`${base}?id=${id}&step=${step}${extra}`, { timeout: 90000 }).catch(e => console.log(id, step, 'goto', String(e).slice(0, 80)))
    await p.waitForFunction(() => window.ready, null, { timeout: 90000 }).catch(() => console.log(id, step, 'not ready'))
    await p.waitForTimeout(extra ? 1800 : 2600)
    const name = `s-${id}-${step}${extra ? '-write' : '-open'}.jpg`
    await p.screenshot({ path: dir + name, type: 'jpeg', quality: 80, timeout: 60000 }).then(() => shots.push(name), e => console.log(id, step, 'shot', String(e).slice(0, 80)))
    await p.close()
  }
  const p = await b.newPage({ viewport: { width: 1640, height: 100 } })
  await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:1fr 1fr;gap:6px;background:#fff">${shots.map(s => `<div style="font:14px sans-serif">${s} <img src="data:image/jpeg;base64,${readFileSync(dir + s).toString('base64')}" style="width:100%;display:block"></div>`).join('')}`)
  await p.waitForTimeout(1500)
  await p.screenshot({ path: `${dir}snaps-${id}.jpg`, type: 'jpeg', quality: 78, fullPage: true, timeout: 90000 })
  await p.close()
  console.log(id, shots.length, 'pictures', Math.round((Date.now() - t0) / 1000) + ' s')
}
await b.close()
