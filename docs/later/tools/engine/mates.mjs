// node .cache/real/mates.mjs <out> [w h]   two real games at once, each in a browser of its own, joined by the game's own words over a hub that lives in this script (tools/host.mjs says the same few words). Nothing leaves this computer.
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
  const [A, B] = [await open('Mo'), await open('Mia')], both = async (n, wait = 55) => { for (let i = 0; i < n; i++) { await Promise.all([tick(A, 3), tick(B, 3)]); await A.waitForTimeout(wait) } }
  await both(8)
  said('Mo ' + await ask(A, `window.game.together.join('127.0.0.1:4195/amber-otter-47', 'Mo'); return window.game.together.state`)); said('Mia ' + await ask(B, `window.game.together.join('127.0.0.1:4195/amber-otter-47', 'Mia', true); return window.game.together.state`))
  for (let i = 0; i < 60; i++) { await both(4); if (await ask(A, `return window.game.together.state`) === 'together' && await ask(B, `return !!window.game.together.friend?.at`)) break }
  const how = `const w = window.game.world, s = w.ink.shared, f = v => [v.x, v.y, v.z, v.w].map(q => +q.toFixed(2)); const i = window.game.guide.at, o = w.places[i]?.owner; return JSON.stringify({ x: +w.body.x.toFixed(2), y: +w.body.y.toFixed(2), friend: window.game.together.friend?.at, owner: o && [+o.along.toFixed(2), +o.at.y.toFixed(2), !!o.lamp], ours: f(s.uLantern.value), other: f(s.uOther.value), host: s.uHost ? f(s.uHost.value) : 'none', rings: s.uRing.value.map(r => [r.x, r.y, r.z].map(q => +q.toFixed(1))) })`
  said('Mo ' + await ask(A, how)); said('Mia ' + await ask(B, how))
  const lot = JSON.parse(await ask(A, `const w = window.game.world, i = w.island.lots.findIndex(l => l.id === '${at}'), l = w.lot(i); return JSON.stringify({ i, s: l.s, s0: l.s0, s1: l.s1 })`)); said(JSON.stringify(lot))
  const stand = async (p, s) => ask(p, `window.game.world.put(${s}); return true`), look = async tag => { await A.screenshot({ path: `${out}/${tag}-Mo.png` }); await B.screenshot({ path: `${out}/${tag}-Mia.png` }); said(tag) }
  // all three apart in the dark: the owner calls at her door, Mia stands beyond her house, Mo between
  await stand(A, lot.s1 + 3); await stand(B, lot.s1 + 10); await both(24); await look('apart'); said('Mo ' + await ask(A, how)); said('Mia ' + await ask(B, how))
  await stand(A, lot.s + 1); await both(24); await look('at-her-house'); said('Mo ' + await ask(A, how)); said('Mia ' + await ask(B, how))
  // Mo walks from the dark past the owner, and both laptops watch
  if (process.env.WALK !== '0') { await stand(A, lot.s1 + 7); await both(14); await A.keyboard.down('ArrowLeft'); for (let k = 0; k < 14; k++) { await both(1, 20); await look(`walk-${String(k).padStart(2, '0')}`) } await A.keyboard.up('ArrowLeft') }
  // what does the third lantern cost? The same picture with it and without it, one after the other, on the card
  await stand(A, lot.s1 + 3); await stand(B, lot.s1 + 9); await both(20)
  for (const q of (process.env.COST ?? '0 3').split(' ').filter(Boolean)) {
    said(`level ${q}: ` + await ask(B, `const w = window.game.world, k = w.ink; k.setLevel(${q}); for (let i = 0; i < 6; i++) window.tick(1 / 60)
      const gl = k.gl.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'), px = new Uint8Array(4), was = k.carry.bind(k), out = [[], []]; let on = true; if (!ext) return 'no timer'
      k.carry = (a, r, m, who) => { if (who === 2 && !on) { k.shared.uHost.value.set(0, -999, 0, .01); return } was(a, r, m, who) }
      for (let i = 0; i < 60; i++) { on = i % 2 === 0; const query = gl.createQuery(); gl.beginQuery(ext.TIME_ELAPSED_EXT, query); window.tick(1 / 60); gl.endQuery(ext.TIME_ELAPSED_EXT); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); let n = 0; while (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE) && n++ < 900) await new Promise(r => setTimeout(r, 1)); out[on ? 0 : 1].push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6) }
      k.carry = was; const mid = l => l.sort((a, b) => a - b)[l.length >> 1].toFixed(2), low = l => l[Math.floor(l.length * .1)].toFixed(2); return 'on the card ' + mid(out[0]) + ' ms with the third lantern, ' + mid(out[1]) + ' without. The quickest tenth: ' + low(out[0]) + ' and ' + low(out[1])`))
    await B.screenshot({ path: `${out}/level-${q}-Mia.png` })
  }
} catch (e) { said(`stopped: ${e.message.slice(0, 600)}`) }
await b.close(); said('done')
