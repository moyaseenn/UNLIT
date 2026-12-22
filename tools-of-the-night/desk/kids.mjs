import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { execSync } from 'node:child_process'
const [shot = 'half'] = process.argv.slice(2)
const server = await chromium.launchServer({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), b = await chromium.connect(server.wsEndpoint()), top = server.process().pid
const secs = (t) => t.trim().split(':').reduce((a, x) => a * 60 + +x, 0)
function used() { const rows = execSync('ps -axo pid=,ppid=,time=').toString().trim().split('\n').map((l) => l.trim().split(/\s+/)), mine = new Set([String(top)]); for (let i = 0; i < 6; i++) for (const [p, q] of rows) if (mine.has(q)) mine.add(p); return rows.reduce((a, [p, , t]) => a + (mine.has(p) ? secs(t) : 0), 0) }
const p = await b.newPage({ viewport: { width: 1512, height: 847 } })
p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 400)))
await p.goto(`http://127.0.0.1:4173/?shot=${shot}&manual=1&q=tiny`)
await p.waitForFunction('window.ready', null, { timeout: 240000 })
const time = async (n = 14) => { const go = (k) => p.evaluate((k) => { const gl = stage.r.getContext(), px = new Uint8Array(4); for (let i = 0; i < k; i++) { stage.render(game.time); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) } }, k); await go(2); const u = used(); await go(n); return Math.round(((used() - u) * 1000) / n) }
await p.evaluate(() => { stage.pre = false; stage.cast = () => {} })
console.log('all', await time())
const names = await p.evaluate(() => { window.kids = stage.scene.children.map((c, i) => ({ c, v: c.visible, n: `${i} ${c.type} ro${c.renderOrder} tris ${c.geometry ? Math.round((c.geometry.index ? c.geometry.index.count : c.geometry.attributes.position.count) / 3 * (c.geometry.instanceCount ?? 1)) : '-'} ${c === stage.town.root ? 'TOWN' : c === stage.sky.mesh ? 'SKY' : c === stage.sea ? 'SEA' : ''}` })); return kids.map((k) => k.v ? k.n : '') })
await p.evaluate(() => { kids.forEach((k) => { k.c.visible = false }) })
console.log('empty scene, post only', await time())
await p.evaluate(() => { window.f0 = stage.post.finish; stage.post.finish = function () { this.r.setRenderTarget(null); this.r.clear() } })
console.log('nothing', await time())
for (let i = 0; i < names.length; i++) { if (!names[i]) continue; await p.evaluate((i) => { kids.forEach((k, j) => { k.c.visible = j === i }) }, i); console.log(names[i], await time(8)) }
await b.close(); await server.close()
