// how much of every picture goes where: prof.mjs [port] [house] : she runs through the street, the time is added up by file and by function
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const [port = '4194', id = '65-first'] = process.argv.slice(2), b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.setDefaultNavigationTimeout(180000); p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 300)))
try {
  await p.goto(`http://127.0.0.1:${port}/?film&full&at=${id}&go`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 150000 })
  const run = n => p.evaluate(n => { for (let i = 0; i < n; i++) window.tick(1 / 60) }, n); await run(90)
  const c = await p.context().newCDPSession(p); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 200 })
  for (const [what, before] of [['standing', null], ['running', () => { const w = window.game.world; w.put(w.body.x - 12); dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true })) }]]) {
    if (before) { await p.evaluate(before); await run(20) }
    await c.send('Profiler.start'); const n = 150; await run(n); const { profile } = await c.send('Profiler.stop')
    const self = new Map(), files = new Map(), dt = profile.timeDeltas, at = new Map(profile.nodes.map(q => [q.id, q])); let all = 0
    profile.samples.forEach((s, i) => { const q = at.get(s).callFrame, f = (q.url.split('/').pop() ?? '').split('?')[0], t = dt[i] / 1000; if (q.functionName === '(idle)' || q.functionName === '(program)') return; all += t; const k = `${q.functionName || '?'} ${f}:${q.lineNumber + 1}`; self.set(k, (self.get(k) ?? 0) + t); files.set(f || q.functionName, (files.get(f || q.functionName) ?? 0) + t) })
    const top = (m, k) => [...m].sort((a, b) => b[1] - a[1]).slice(0, k).map(([a, t]) => `${(t / n).toFixed(2)} ${a}`).join(' | ')
    const w = await p.evaluate(() => ({ folk: window.game.world.folk.length, seen: window.game.world.folk.filter(f => f.mesh.visible).length }))
    console.log(`${what}: ${(all / n).toFixed(1)} ms a picture, people ${w.seen} of ${w.folk}\n  files: ${top(files, 16)}\n  functions: ${top(self, 22)}`)
  }
} finally { await b.close() }
