// node .cache/pair.mjs <out> <w> <h> <case>   two real games side by side in one browser, the way two laptops play the opening. What one says goes to the other through here, 50 ms later, and both clocks are in our hand.
// cases: both (B comes 1.5 s later, A lights the lamp), wait (B looks around for ten seconds first), alone (B never comes), call (B dawdles, and the man calls him too), first (only the first look at each other)
import { mkdirSync } from 'node:fs'
import { chromium } from 'playwright'
const [out, W, H, name = 'both'] = process.argv.slice(2), port = process.env.PORT4 || 4180; mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const t0 = Date.now(), log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(0)}]`, ...a)
const open = async (who, coat) => {
  const x = await b.newContext({ viewport: { width: +W, height: +H } }), p = await x.newPage(); p.who = who; p.t = 0
  p.on('pageerror', e => log(who, 'ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') log(who, 'CONSOLE', m.text().slice(0, 200)) })
  await p.goto(`http://127.0.0.1:${port}/?full&film`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.tick && window.game?.world?.island && window.game.titling', null, { timeout: 240000 })
  await p.evaluate(([me, coat, other]) => {
    const g = game, t = g.together, ink = g.world.ink, draw = ink.render.bind(ink); window.__draw = true; ink.render = (...a) => (window.__draw ? draw(...a) : undefined)
    window.__t = 1; performance.now = () => window.__t * 1000; t.clock = performance.now(); window.__out = []; const ears = {}
    const peer = { id: me === 'aa' ? 'zz' : 'aa', name: other, since: 0, away: false, look: { coat: coat === 'red' ? 'blue' : 'red' } }
    const link = { code: 'x', me, peers: () => [peer], state: () => 'together', trouble: () => null, clock: () => window.__t * 1000, offset: () => 0, send: (k, d) => window.__out.push([k, JSON.stringify(d)]), leave() {}, hello() {}, on: (k, f) => { ears[k] = f }, onPeer() {} }
    sessionStorage.setItem('unlit/coat', coat); t.link = link; t.chosen = true; t.rooms.set('x', link)
    link.on('~at', m => { t.theirs = t.moved(m); t.friend?.hear(m.t, m.v, m.z, m.l) }); link.on('won', m => t.share(m)); link.on('lamp', () => (t.burns = true)); link.on('gate', () => {})
    window.__hear = all => { for (const [k, d] of all) ears[k]?.(JSON.parse(d)) }
    t.coats = () => [coat, coat === 'red' ? 'blue' : 'red']; t.met(peer)
  }, who === 'A' ? ['aa', coat, 'Mia'] : ['zz', coat, 'Mo'])
  return p
}
const A = await open('A', 'red'), B = await open('B', 'blue'); log('both are at the title')
let t = 0, k = 0
/** both go on by n steps of 1/60 s, and hear each other every third one */
const T = async n => { for (let left = n; left > 0; left -= 3) { const m = Math.min(3, left), said = await Promise.all([A, B].map(p => p.evaluate(m => { for (let i = 0; i < m; i++) { window.__t += 1 / 60; window.__draw = i === m - 1; window.tick(1 / 60) } return window.__out.splice(0) }, m))); await Promise.all([A.evaluate(s => __hear(s), said[1]), B.evaluate(s => __hear(s), said[0])]) } t += n / 60 }
const only = process.env.ONLY?.split(','), shot = async what => { if (only && !only.includes(what)) return; const n = String(k++).padStart(3, '0'); await Promise.all([A, B].map(p => p.screenshot({ path: `${out}/${n}-${what}-${t.toFixed(1)}-${p.who}.jpg`, quality: 86, type: 'jpeg' }))) }
const say = p => p.evaluate(() => { const g = window.game, w = g.world, b = w.body, i = w.island.lots.findIndex(l => l.id === 'pier-5'), l = w.lot(i), f = w.places[i]?.lift, m = g.together.friend; return { x: +(b.x - l.s).toFixed(1), y: +(b.y - l.y).toFixed(1), them: m?.at && m.drawn ? [+(m.kid.group.position.x - w.kid.group.position.x).toFixed(1), +(m.at.x - l.s).toFixed(1), +(m.at.y - l.y).toFixed(1)] : null, high: f ? +f.high.toFixed(2) : null, talk: g.guide.talk.on ? g.guide.talk.text : '', held: g.together.holds, scene: g.scene, burns: g.last.on, keys: [...g.hints.list.keys()].join(' ') } })
const tell = async what => log(what, t.toFixed(1), 'A', JSON.stringify(await say(A)), 'B', JSON.stringify(await say(B)))
const both = async f => { await f(A); await f(B) }, down = p => p.keyboard.down('ArrowRight'), up = p => p.keyboard.up('ArrowRight')
for (let i = 0; i < 40; i++) { await T(15); if (await A.evaluate('!!game.rope?.up') && await B.evaluate('!!game.rope?.up')) break }
await shot('title'); await both(p => p.keyboard.press('Enter')); for (let i = 0; i < 60; i++) { await T(6); if (!(await A.evaluate('game.titling')) && !(await B.evaluate('game.titling'))) break } t = 0; await tell('the street')
for (let i = 0; i < 14; i++) { await T(24); await shot('first'); if ((await say(A)).keys.includes('run') && (await say(B)).keys.includes('run')) break } await T(30); await shot('stand'); await tell('they stand')
if (name !== 'first') {
  await down(A); if (name === 'both') { await T(60); await down(B) }
  let a, q, came = name === 'both', still = 0
  for (let i = 0; i < 400; i++) {
    await T(12); a = await say(A); q = await say(B); if (a.x > -11 && i % 2 === 0 && name !== 'call') await shot('lift')
    if (a.x > 3.9) await up(A); if (q.x > 3.9) await up(B)
    if (name === 'wait' && !came && a.talk.includes('wait')) { still += 0.2; if (still > 3) { came = true; await down(B); await tell('B starts') } }
    if (a.high > 0.02) { await tell('it goes'); break }
    if (i % 25 === 24) await tell('...')
    if (name === 'call' && a.talk.includes('wait')) { // B dawdles: he stands where he is, then on the way, then right beside the lift. Does the man call him?
      for (const stop of [-99, -13, -1]) {
        if (stop > -99) { await down(B); for (let j = 0; j < 60; j++) { await T(6); if ((await say(B)).x > stop) break } await up(B) }
        for (let j = 0; j < 5; j++) { await T(48); await shot('dawdles') } await tell('B stands at ' + stop)
      }
      await b.close(); log('done'); process.exit(0)
    }
  }
  for (let i = 0; i < 60; i++) { await T(15); await shot('ride'); a = await say(A); q = await say(B); if (a.keys.includes('last') && (name !== 'both' || q.keys.includes('last'))) break } await tell('up there'); await T(30); await shot('key')
  await A.keyboard.press('Enter'); for (let i = 0; i < 16; i++) { await T(10); await shot('lamp') } await tell('the lamp')
  for (let i = 0; i < 80; i++) { await T(30); await shot('moths'); a = await say(A); q = await say(B); if (!a.scene && !q.scene) break } await tell('dark'); for (let i = 0; i < 12; i++) { await T(20); await shot('after') } await tell('end')
}
await b.close(); log('done')
