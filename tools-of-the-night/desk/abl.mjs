import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { execSync } from 'node:child_process'
const [shot = 'half'] = process.argv.slice(2)
const server = await chromium.launchServer({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), b = await chromium.connect(server.wsEndpoint()), top = server.process().pid
const secs = (t) => t.trim().split(':').reduce((a, x) => a * 60 + +x, 0)
function used() { const rows = execSync('ps -axo pid=,ppid=,time=').toString().trim().split('\n').map((l) => l.trim().split(/\s+/)), mine = new Set([String(top)]); for (let i = 0; i < 6; i++) for (const [p, q] of rows) if (mine.has(q)) mine.add(p); return rows.reduce((a, [p, , t]) => a + (mine.has(p) ? secs(t) : 0), 0) }
const p = await b.newPage({ viewport: { width: 1512, height: 847 } })
p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 400)))
p.on('console', (m) => { if (m.type() === 'error') console.log('CON', m.text().slice(0, 900)) })
await p.goto(`http://127.0.0.1:4173/?shot=${shot}&manual=1&q=tiny`)
await p.waitForFunction('window.ready', null, { timeout: 240000 })
await p.evaluate(() => { stage.pre = false; stage.cast = () => {}; window.f0 = stage.town.chunks[0].material.fragmentShader; window.set = (reps) => { let f = f0; for (const [a, b] of reps) { if (!f.includes(a)) console.error('no ' + a); f = f.split(a).join(b) } for (const m of new Set(stage.casters.map((c) => c.material))) { m.fragmentShader = f; m.needsUpdate = true } } })
const run = async (name, reps, n = 10) => {
  await p.evaluate((r) => set(r), reps)
  const go = (k) => p.evaluate((k) => { const gl = stage.r.getContext(), px = new Uint8Array(4); for (let i = 0; i < k; i++) { stage.render(game.time); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px) } }, k)
  await go(2); const u = used(); await go(n)
  console.log(name.padEnd(34), Math.round(((used() - u) * 1000) / n))
}
const E = 'if(vW.y<uClipY) discard;'
await run('whole', [])
await run('constant colour', [[E, E + ' if(vW.x<1e9){ o=vec4(vC,1.); return; }']])
await run('no lamps', [['if(bo.r>2e-6) lp=lamps(', 'if(bo.r>2e6) lp=lamps(']])
await run('no lantern', [['vec3 lantern(vec3 P, vec3 N, vec3 V, float gloss, float pw, float thin, out vec3 sp){', 'vec3 lantern(vec3 P, vec3 N, vec3 V, float gloss, float pw, float thin, out vec3 sp){ if(P.x<1e9){ sp=vec3(0.); return vec3(0.); }']])
await run('no moon shadow', [['ms=moonShadow(vW,N)*.85', 'ms=.85']])
await run('no material texture', [['vec4 m=texture(uMat,vec3(mu,vL)); vec2 nn=vec2(0.);', 'vec4 m=vec4(.5); vec2 nn=vec2(0.);']])
await run('one wave', [['if(LY==5||LY==6||LY==8||LY==3){ // ground', 'if(LY==99){ // ground']])
await run('no kinds', [['if(kind==3.||kind==4.){ thin=1.;', 'kind=0.; if(kind==3.||kind==4.){ thin=1.;']])
await run('whole again', [])
await b.close(); await server.close()
