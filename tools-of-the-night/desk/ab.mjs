// A/B: pre-pass on and off, in the same page.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { execSync } from 'node:child_process'
const [gl, ...jobs] = process.argv.slice(2)
const args = gl === 'metal' ? ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
const server = await chromium.launchServer({ args }), b = await chromium.connect(server.wsEndpoint()), top = server.process().pid
const secs = (t) => t.trim().split(':').reduce((a, x) => a * 60 + +x, 0)
function used() { const rows = execSync('ps -axo pid=,ppid=,time=').toString().trim().split('\n').map((l) => l.trim().split(/\s+/)), mine = new Set([String(top)]); for (let i = 0; i < 6; i++) for (const [p, q] of rows) if (mine.has(q)) mine.add(p); return rows.reduce((a, [p, , t]) => a + (mine.has(p) ? secs(t) : 0), 0) }
for (const job of jobs) {
  const [tier, shot] = job.split(':')
  const p = await b.newPage({ viewport: { width: 1512, height: 847 } })
  p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 400)))
  p.on('console', (m) => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 600)) })
  await p.goto(`http://127.0.0.1:4173/?shot=${shot}&manual=1&q=${tier}`)
  await p.waitForFunction('window.ready', null, { timeout: 240000 })
  const go = (pre, k) => p.evaluate(([pre, k]) => { stage.pre = pre; const gl = stage.r.getContext(), px = new Uint8Array(4), t = []; for (let i = 0; i < k; i++) { const a = performance.now(); stage.render(game.time); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a) } t.sort((x, y) => x - y); return t[t.length >> 1] }, [pre, k])
  const n = gl === 'metal' ? 60 : 8
  for (const pre of [false, true, false, true]) { await go(pre, 2); const u = used(), ms = await go(pre, n); console.log(job, 'pre', pre, 'median', ms.toFixed(1), 'cpu/frame', Math.round(((used() - u) * 1000) / n)) }
  await p.close()
}
await b.close(); await server.close()
