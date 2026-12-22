// How much of the software cost is per vertex and how much per pixel.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { execSync } from 'node:child_process'
const [shot = 'half'] = process.argv.slice(2)
const server = await chromium.launchServer({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), b = await chromium.connect(server.wsEndpoint()), top = server.process().pid
const secs = (t) => t.trim().split(':').reduce((a, x) => a * 60 + +x, 0)
function used() { const rows = execSync('ps -axo pid=,ppid=,time=').toString().trim().split('\n').map((l) => l.trim().split(/\s+/)), mine = new Set([String(top)]); for (let i = 0; i < 6; i++) for (const [p, q] of rows) if (mine.has(q)) mine.add(p); return rows.reduce((a, [p, , t]) => a + (mine.has(p) ? secs(t) : 0), 0) }
for (const size of ['1512x847', '756x424', '378x212', '96x54']) {
  const [width, height] = size.split('x').map(Number)
  const p = await b.newPage({ viewport: { width, height } })
  p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 400)))
  await p.goto(`http://127.0.0.1:4173/?shot=${shot}&manual=1&q=tiny`)
  await p.waitForFunction('window.ready', null, { timeout: 240000 })
  const go = (k) => p.evaluate((k) => { const gl = stage.r.getContext(), px = new Uint8Array(4), t = []; for (let i = 0; i < k; i++) { const a = performance.now(); stage.render(game.time); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a) } return Math.min(...t) }, k)
  await go(4); const u = used(); const best = await go(16)
  const d = await p.evaluate(() => stage.drawn)
  console.log(size.padEnd(10), 'cpu', Math.round(((used() - u) * 1000) / 16), 'best wall', best.toFixed(0), JSON.stringify(d))
  await p.close()
}
await b.close(); await server.close()
