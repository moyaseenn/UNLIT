// node .cache/real/mates2.mjs <out> [w h]   the second half: the owner's first seconds, one of us high up at the house, and what the third lantern costs. Two real games at once, each in a browser of its own, joined by the game's own words over a hub that lives in this script (tools/host.mjs says the same few words). Nothing leaves this computer.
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
  const A = await open('Mo'), one = await ask(A, `const w = window.game.world, i = w.island.lots.findIndex(l => l.id === '${at}'), l = w.lot(i); return JSON.stringify({ i, s: l.s, s0: l.s0, s1: l.s1, y: l.y })`), lot = JSON.parse(one); said(one)
  // the owner strikes a match: is he lit from the first moment?
  for (let k = 0; k < 12; k++) { await tick(A, 6); await A.waitForTimeout(30); await A.screenshot({ path: `${out}/first-${String(k).padStart(2, '0')}.png` }) }
  said('first seconds'); const B = await open('Mia'), both = async (n, wait = 55) => { for (let i = 0; i < n; i++) { await Promise.all([tick(A, 3), tick(B, 3)]); await A.waitForTimeout(wait) } }
  said('Mo ' + await ask(A, `window.game.together.join('127.0.0.1:4195/amber-otter-47', 'Mo'); return window.game.together.state`)); said('Mia ' + await ask(B, `window.game.together.join('127.0.0.1:4195/amber-otter-47', 'Mia', true); return window.game.together.state`))
  for (let i = 0; i < 60; i++) { await both(4); if (await ask(A, `return window.game.together.state`) === 'together' && await ask(B, `return !!window.game.together.friend?.at`)) break }
  const how = `const w = window.game.world, s = w.ink.shared, f = v => [v.x, v.y, v.z, v.w].map(q => +q.toFixed(2)); return JSON.stringify({ x: +w.body.x.toFixed(2), y: +w.body.y.toFixed(2), friend: window.game.together.friend?.at, ours: f(s.uLantern.value), other: f(s.uOther.value), host: f(s.uHost.value) })`
  const look = async tag => { await A.screenshot({ path: `${out}/${tag}-Mo.png` }); await B.screenshot({ path: `${out}/${tag}-Mia.png` }); said(tag) }
  // Mo is high up at the house (held there, as the lift would), Mia is below beside the owner
  const hold = (s, up, n) => A.evaluate(([s, y, n]) => { for (let j = 0; j < n; j++) { window.game.world.put(s, y); window.tick(1 / 30) } }, [s, lot.y + up, n])
  await ask(B, `window.game.world.put(${lot.s0 + 3.2}); return true`)
  for (let i = 0; i < 26; i++) { await Promise.all([hold(lot.s + 1.5, 6.4, 3), tick(B, 3)]); await A.waitForTimeout(55) }
  await look('high'); said('Mo ' + await ask(A, how)); said('Mia ' + await ask(B, how))
  for (let k = 0; k < 10; k++) { for (let i = 0; i < 2; i++) { await Promise.all([hold(lot.s + 1.5 - (k + i / 2) * .5, 6.4, 3), tick(B, 3)]); await A.waitForTimeout(40) } await look(`high-${String(k).padStart(2, '0')}`) }
  // what the third lantern costs, on the card: the same picture with it and without it, one after the other
  for (const q of (process.env.COST ?? '0 3').split(' ').filter(Boolean)) {
    said(`level ${q}: ` + await ask(B, `const w = window.game.world, k = w.ink; k.setLevel(${q}); for (let i = 0; i < 8; i++) window.tick(1 / 60)
      const gl = k.gl.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), px = new Uint8Array(4), was = k.carry.bind(k), out = [[], []]; let on = true; if (!ext) return 'no timer'
      k.carry = (a, r, m, who) => { if (who === 2 && !on) { k.shared.uHost.value.set(0, -999, 0, .01); return } was(a, r, m, who) }
      for (let i = 0; i < 260; i++) { on = i % 2 === 0; const query = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, query); window.tick(1 / 60); gl.endQuery(ext.TIME_ELAPSED_EXT); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0; while (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE) && n++ < 900) await new Promise(r => setTimeout(r, 1)); out[on ? 0 : 1].push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6) }
      k.carry = was; for (const l of out) l.sort((a, b) => a - b); const at = (l, q) => l[Math.floor(l.length * q)].toFixed(2); return ['the quickest twentieth', .05, 'tenth', .1, 'quarter', .25, 'half', .5].reduce((t, v) => typeof v === 'string' ? t + ', ' + v : t + ' ' + at(out[0], v) + ' with, ' + at(out[1], v) + ' without', '')`))
    await B.screenshot({ path: `${out}/level-${q}-Mia.png` })
  }
} catch (e) { said(`stopped: ${e.message.slice(0, 600)}`) }
await b.close(); said('done')
