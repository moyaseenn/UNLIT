// node .cache/real/mates3.mjs <out> [w h]   colours near a lantern: an owner in the dark strikes a match, then all three lanterns at one door, then only hers, then Mo walks past. Two real games at once, each in a browser of its own, joined by the game's own words over a hub that lives in this script (tools/host.mjs says the same few words). Nothing leaves this computer.
// They stand in the dark street at the house AT (65-variables: The Crane), whose owner calls with a lamp. Pictures from both laptops, then Mo walks and both film it, then what the third lantern costs (COST="0 3").
import { sheets } from './sheets.mjs'
import { chromium } from 'playwright'
import { mkdirSync, rmSync } from 'node:fs'
const [out, w = '1280', h = '720'] = process.argv.slice(2), at = process.env.AT ?? '65-variables', port = process.env.PORT ?? '4192', said = t => console.log(new Date().toTimeString().slice(0, 8), t)
rmSync(out, { recursive: true, force: true }); mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] }); said('browser is there')
const here = new Map(); let count = 0 // the hub
const hub = ws => { let me = 0; ws.onMessage(m => { m = String(m); if (m.startsWith('join ')) { me = ++count; ws.send(`you ${me}`); for (const [n, o] of here) { ws.send(`+${n}`); o.send(`+${me}`) } here.set(me, ws); return } const cut = m.indexOf('|'); here.get(+m.slice(0, cut))?.send(`${me}|${m.slice(cut + 1)}`) }); ws.onClose(() => { here.delete(me); for (const o of here.values()) o.send(`-${me}`) }) }
const open = async who => {
  const c = await b.newContext({ viewport: { width: +w, height: +h } }), p = await c.newPage(); p.setDefaultTimeout(900000); await p.routeWebSocket(/\/meet\/line$/, hub)
  p.on('pageerror', e => said(`${who} error in the page: ${e.message}`)); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/Mismatch between texture/.test(m.text())) said(`${who} ${m.type()} ${m.text().slice(0, 700)}`) })
  await sheets(p); await p.goto(`http://127.0.0.1:${port}/?film&at=${at}`, { timeout: 900000, waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.tick, null, { timeout: 900000 }); said(`${who} stands`); return p
}
const tick = (p, n) => p.evaluate(k => { for (let j = 0; j < k; j++) window.tick(1 / 30) }, n)
const ask = async (p, body) => { try { return await p.evaluate(`(async () => { ${body} })()`) } catch (e) { return 'NO: ' + e.message.slice(0, 300) } }
try {
  const A = await open('Mo'), one = await ask(A, `const w = window.game.world, i = w.island.lots.findIndex(l => l.id === '${at}'), l = w.lot(i); w.put(l.s + 3.6); return JSON.stringify({ i, s: l.s, s0: l.s0, s1: l.s1, y: l.y })`), lot = JSON.parse(one); said(one)
  // the owner stands in the dark, far from our lantern, and strikes a match
  for (let k = 0; k < 15; k++) { await tick(A, 6); await A.waitForTimeout(30); await A.screenshot({ path: `${out}/first-${String(k).padStart(2, '0')}.png` }) }
  const how = `const w = window.game.world, s = w.ink.shared, f = v => [v.x, v.y, v.z, v.w].map(q => +q.toFixed(2)), o = w.places[window.game.guide.at]?.owner, h = o?.lamp?.halo?.geometry.getAttribute('aC'), st = o && w.island.strip.frame(o.along), deep = (x, z) => +((x - st.x) * st.tz - (z - st.z) * st.tx).toFixed(2); return JSON.stringify({ x: +w.body.x.toFixed(2), friend: window.game.together.friend?.at, ours: f(s.uLantern.value), other: f(s.uOther.value), host: f(s.uHost.value), owner: o && +o.along.toFixed(2), 'metres behind the middle of the street: her lamp': o && deep(s.uHost.value.x, s.uHost.value.z), 'its glow': h && deep(h.getX(0), h.getZ(0)) })`
  said('first seconds ' + await ask(A, how)); const B = await open('Mia'), both = async (n, wait = 55) => { for (let i = 0; i < n; i++) { await Promise.all([tick(A, 3), tick(B, 3)]); await A.waitForTimeout(wait) } }
  said('Mo ' + await ask(A, `window.game.together.join('127.0.0.1:4195/amber-otter-47', 'Mo'); return window.game.together.state`)); said('Mia ' + await ask(B, `window.game.together.join('127.0.0.1:4195/amber-otter-47', 'Mia', true); return window.game.together.state`))
  for (let i = 0; i < 60; i++) { await both(4); if (await ask(A, `return window.game.together.state`) === 'together' && await ask(B, `return !!window.game.together.friend?.at`)) break }
  const stand = async (p, s) => ask(p, `window.game.world.put(${s}); return true`), look = async tag => { await A.screenshot({ path: `${out}/${tag}-Mo.png` }); await B.screenshot({ path: `${out}/${tag}-Mia.png` }); said(tag) }
  await stand(A, lot.s0 + 4.6); await stand(B, lot.s0 + 3.2); await both(26); await look('three'); said('Mo ' + await ask(A, how)); said('Mia ' + await ask(B, how))
  await stand(A, lot.s1 + 3); await stand(B, lot.s1 + 10); await both(26); await look('apart'); said('Mo ' + await ask(A, how))
  await stand(A, lot.s + 1.5); await both(14); await A.keyboard.down('ArrowLeft'); for (let k = 0; k < 16; k++) { await both(1, 20); await A.screenshot({ path: `${out}/walk-${String(k).padStart(2, '0')}.png` }) } await A.keyboard.up('ArrowLeft'); said('walked')
} catch (e) { said(`stopped: ${e.message.slice(0, 600)}`) }
await b.close(); said('done')
