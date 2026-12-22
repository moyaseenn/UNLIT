// where does the time go? one painted page, parts switched off in turns
await new Promise(r => setTimeout(r, 1300))
import { chromium } from 'playwright'
const [query = 'at=h20&lit=all&near=5', rounds = '6', size = '1280x720', q = '5'] = process.argv.slice(2), [w, h] = size.split('x').map(Number)
const b = await chromium.launch({ args: process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit'] })
const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log(e.message)); await p.goto(`http://127.0.0.1:4187/dev/world.html?hold&q=${q}&${query}&paint`); await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
const out = await p.evaluate(async rounds => {
  const s0 = world.body.x, all = {}, parts = i => world.places.flatMap(p => p ? p.parts.filter(m => i === 'marks' ? m.material === world.paint.marks : i === 'solid' ? m.material === world.paint.solid : m.material === world.solid) : [])
  const vis = (i, on) => parts(i).forEach(m => { m.visible = on }), sky = on => { world.scene.children.forEach(o => { if (o !== world.town) o.visible = on }) }
  const ways = { all: [() => {}, () => {}], 'old ink pass': [() => { world.ink.painted = false }, () => { world.ink.painted = true }], 'no marks': [() => vis('marks', false), () => vis('marks', true)], 'no painted solids': [() => vis('solid', false), () => vis('solid', true)], 'no old solids': [() => vis('old', false), () => vis('old', true)],
    'no town at all': [() => { ['marks', 'solid', 'old'].forEach(i => vis(i, false)) }, () => { ['marks', 'solid', 'old'].forEach(i => vis(i, true)) }], 'no shadow picture': [() => { world.ink.shadowOn = false }, () => { world.ink.shadowOn = true }] }
  for (let r = 0; r < rounds + 1; r++) for (const k in ways) { world.put(s0); ways[k][0](); const t = await clock(4); ways[k][1](); if (r) (all[k] ??= []).push(...t.chip.slice(1)) }
  return Object.fromEntries(Object.entries(all).map(([k, v]) => { v.sort((x, y) => x - y); return [k, [.1, .5, .9].map(q => +v[Math.floor(v.length * q)].toFixed(2)).join(' ')] }))
}, +rounds)
for (const k in out) console.log(k.padEnd(20), out[k]); await b.close()
