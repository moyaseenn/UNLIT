// Close-ups of anything in the town, in a building's own metres, so a before and an after are the same picture.
//   node tools/world/close.mjs <out folder> <shots.json> [name name ...]      PORT=4185 by default
// A shot: { "name", "at": lot id or h0.., "look": [x, y, z], "from": [x, y, z], "fov": 20, "dark": true, "w": 1440, "h": 810, "wait": 40 }
import { chromium } from 'playwright'
import { mkdirSync, readFileSync } from 'node:fs'
const [out, list, ...only] = process.argv.slice(2), port = process.env.PORT ?? 4185
if (!out || !list) { console.error('node tools/world/close.mjs <out folder> <shots.json> [names]'); process.exit(1) }
mkdirSync(out, { recursive: true })
const shots = JSON.parse(readFileSync(list, 'utf8')).filter(s => !only.length || only.some(o => s.name.includes(o)))
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const pages = new Map()
  for (const s of shots) {
    const key = `${s.island ?? 'saltwick'} ${s.at} ${!!s.dark}`
    let p = pages.get(key)
    if (!p) {
      for (const q of pages.values()) await q.close()
      pages.clear()
      p = await b.newPage({ viewport: { width: s.w ?? 1440, height: s.h ?? 810 }, deviceScaleFactor: 1 })
      p.on('pageerror', e => console.log('page error:', e.message))
      p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)) })
      await p.goto(`http://127.0.0.1:${port}/dev/world.html?island=${s.island ?? 'saltwick'}&at=${s.at}&near=${s.near ?? 2}&hold&q=5${s.dark ? '' : '&lit=all'}`)
      await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
      pages.set(key, p)
    }
    await p.setViewportSize({ width: s.w ?? 1440, height: s.h ?? 810 })
    await p.evaluate(s => {
      const i = isNaN(Number(s.at)) ? (/^h\d/.test(s.at) ? island.lots.map((l, i) => [l, i]).filter(([l]) => l.kind === 'house')[Number(s.at.slice(1))][1] : island.lots.findIndex(l => l.id === s.at)) : Number(s.at)
      const l = island.strip.lots[i], V = world.now.eye.constructor, v = q => new V(...world.out(l, ...q))
      world.put(l.s + (s.me ?? -40)); world.go({ k: 'pose', pose: { eye: v(s.from), look: v(s.look), fov: s.fov ?? 20 } }, 0.001)
      for (let n = 0; n < (s.wait ?? 40); n++) world.update(1 / 60, keys)
    }, s)
    await p.screenshot({ path: `${out}/${s.name}.png` }); console.log(`${out}/${s.name}.png`)
  }
} finally { await b.close() }
