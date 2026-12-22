// Close-ups of our player at one clock tick after the other: node close.mjs <url> <out prefix> <zoom metres> 'keys at tick,…'
import { chromium } from 'playwright'
const [url, out, high = '2.2', plan = ''] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 300)))
await p.goto(url); await p.waitForFunction('window.ready && window.tick', null, { timeout: 30000 })
const steps = plan.split(',').filter(Boolean).map(s => s.split(':')) // e.g. 0:tick60, 60:shotA
for (const [what, arg] of steps) {
  if (what === 'down') await p.keyboard.down(arg)
  else if (what === 'up') await p.keyboard.up(arg)
  else if (what === 'tick') await p.evaluate(n => { for (let i = 0; i < n; i++) window.tick(1 / 60) }, Number(arg))
  else if (what === 'eval') console.log(JSON.stringify(await p.evaluate(arg)))
  else if (what === 'shot') {
    const box = await p.evaluate(h => { const w = game.world, g = w.kid.group.position, q = w.project([g.x, g.y + 0.75, g.z]), a = w.project([g.x, g.y, g.z]), c = w.project([g.x, g.y + 1, g.z]); return { x: q.x ?? q[0], y: q.y ?? q[1], s: Math.abs((a.y ?? a[1]) - (c.y ?? c[1])) * h } }, Number(high))
    await p.screenshot({ path: `${out}-${arg}.png`, clip: { x: Math.max(0, box.x - box.s / 2), y: Math.max(0, box.y - box.s / 2), width: box.s, height: box.s } }); console.log(arg, JSON.stringify(box))
  }
}
await b.close()
