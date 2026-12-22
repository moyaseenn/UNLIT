// node .cache/whole.mjs <out prefix> <w> <h> <house> <lights on at the start> <until this many are on> [what to film: h hello, c closing and climb, u our own way up, f the end] [each how many ticks]
// One whole house with real keys on the tick clock (film), and pictures of everything between two programs.
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright'
// More than one job goes through the same browser: a job is one text with spaces between its parts. "routes 65-strings" asks for the ways up of a whole island.
const src = readFileSync('tools/watch/houses.mjs', 'utf8'), port = process.env.PORT4 || 4180
const cut = (a, b) => { const i = src.indexOf(a) + a.length; return src.slice(i, src.indexOf(b, i)).trim() }
const inPage = `(${cut('const inPage = ', '// ------------------------------------------------------------------ the book of answers')})(true)`, answersOf = cut('const answersOf = ', '// ------------------------------------------------------------------ playing one house')
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const jobs = process.argv.length > 4 && !process.argv[2].includes(' ') ? [process.argv.slice(2).join(' ')] : process.argv.slice(2)
for (const j of jobs) { console.log('---', j, new Date().toLocaleTimeString()); const a = j.split(' '); try { if (a[0] === 'routes') await routes(a[1]); else await run(a) } catch (e) { console.log('BROKE', String(e.stack || e).slice(0, 500)) } }
await b.close()
async function routes(id) {
  const p = await b.newPage({ viewport: { width: 800, height: 450 } }); p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 300))); await p.addInitScript({ path: '.cache/prep.js' })
  await p.goto(`http://127.0.0.1:${port}/?at=${id}&full&film`, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.ready && window.tick && window.game?.world?.island', null, { timeout: 240000 })
  const text = await p.evaluate(() => window.routes()); writeFileSync(`.cache/routes-${id}.txt`, text); const rows = text.split('\n'); console.log(rows.length, 'houses,', rows.filter(r => r.includes('NO')).length, 'without a way'); for (const r of rows.filter(r => r.includes('NO'))) console.log(r.slice(0, 500)); await p.close()
}
async function run([out, W, H, id, from = '0', to = '4', shows = 'hcuf', EACH = '6']) {
const p = await b.newPage({ viewport: { width: +W, height: +H } })
p.on('pageerror', e => console.log('ERROR', String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)) })
await p.addInitScript(inPage); await p.addInitScript({ path: '.cache/prep.js' })
const url = process.env.URL4 || `http://127.0.0.1:${port}/?at=${id}&full&film`
await p.goto(url, { timeout: 180000, waitUntil: 'commit' }); await p.waitForFunction('window.ready && window.tick && window.game?.world?.island', null, { timeout: 240000 })
const T = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(3) } }
const say = []; let count = 0
const shot = async name => { const f = `${out}-${name}${String(count++).padStart(3, '0')}`; await p.screenshot({ path: `${f}.png` }); return f }
const film = async (name, n, each = +EACH) => { for (let i = 0; i < n; i++) { await T(each); await shot(name) } }
const look = () => p.evaluate(h => { const s = window.look(h, false), g = window.game; return { ...s, door: !!g.hints.box('door')?.width, talk: g.guide.talk.on ? g.guide.talk.text : '', climbs: g.guide.climbs, scene: g.scene } }, id)
const key = async (k, n = 1) => { for (let i = 0; i < n; i++) await p.keyboard.press(k) }
const held = new Set(), hold = async (k, on) => { if (on === held.has(k)) return; if (on) { held.add(k); await p.keyboard.down(k) } else { held.delete(k); await p.keyboard.up(k) } }
const free = async () => { for (const k of [...held]) await hold(k, false) }
if (+from) { await T(60); await p.evaluate(([h, n]) => window.prep(h, n), [id, +from]); await T(120) }
const book = (await p.evaluate(`(${answersOf})(['${id}'])`))[id], STEPS = ['floor0', 'floor1', 'floor2', 'beacon']
console.log(id, JSON.stringify(Object.fromEntries(Object.entries(book.steps).map(([k, s]) => [k, s.fills || s.answers?.[0] || s.wrong]))).slice(0, 700))
/** Our own way there with the arrow keys and Space, over the same hops the hint shows. */
const walkTo = async (climb, name) => {
  await p.evaluate(async ([h, c]) => { const { way } = await import('/src/game/ahead.ts'), { spots } = await import('/src/world/shot.ts'), g = window.game, w = g.world, i = w.island.lots.findIndex(l => l.id === h), l = w.lot(i), q = spots(c, w.island.lots[i].flip).you
    window.pilot = () => { const b = w.body, goal = { x: l.s + q[0], y: l.y + q[1] }, there = Math.abs(b.x - goal.x) < 0.3 && Math.abs(b.y - goal.y) < 0.4; if (there && b.on) return { there: true }
      if (!window.leg || b.on) { const hops = b.on ? way(w.ground.ledges(b.x, 9), { x: b.x, y: b.y }, goal, w.rides(i)) : null; if (b.on) window.leg = hops && hops[0] ? hops[0] : { to: goal, walk: true }; if (b.on && !hops) return { stuck: true } }
      const h = window.leg, dir = (to, near) => Math.abs(to - b.x) < near ? 0 : Math.sign(to - b.x)
      if (h.walk) return { dir: dir(goal.x, 0.12) }
      if (b.on) { if (h.on && b.y < h.from.y - 0.1) return { dir: 0 }; const d = dir(h.from.x, 0.22), slow = Math.abs(b.vx) > 1.5 && !d; return d ? { dir: d } : slow && Math.sign(b.vx) !== Math.sign(h.to.x - h.from.x) ? { dir: 0 } : { dir: Math.sign(h.to.x - h.from.x), jump: true } }
      return { dir: dir(h.to.x, 0.15), jump: b.vy > 0 } } }, [id, climb])
  for (let i = 0; i < 260; i++) { const q = await p.evaluate(() => window.pilot()); if (q.there) break; if (q.stuck) { console.log('NO WAY to', climb); break }
    await hold('ArrowLeft', q.dir < 0); await hold('ArrowRight', q.dir > 0); await hold(' ', !!q.jump); await T(3); if (shows.includes('u') && i % 2) await shot(name) }
  await free()
}
const type = async code => { await key('Meta+a'); await key('Backspace'); for (const [k, row] of code.replace(/\s+$/, '').split('\n').entries()) { if (k) { await key('Enter'); const got = await p.evaluate(() => { const v = window.game.stage.editor.view; return v.state.doc.lineAt(v.state.selection.main.head).text }), want = row.length - row.trimStart().length; if (got.length > want) await key('Meta+Backspace'); const have = got.length > want ? 0 : got.length; if (want > have) await p.keyboard.type(' '.repeat(want - have)) } await p.keyboard.type(row.trimStart()) } }
try {
  for (let climb = +from; climb < +to; climb++) {
    const step = book.steps[STEPS[climb]], N = climb + 1
    if (climb === 0) { await T(60); await hold('ArrowRight', true); for (let i = 0; i < 90; i++) { await T(6); if (shows.includes('h')) await shot(`${N}h`); if ((await look()).door) break } await free(); if (shows.includes('h')) await film(`${N}h`, 26, 6); else await T(150) }
    let s = await look(); for (let k = 0; k < 40 && !s.door && !s.busy; k++) { await T(10); s = await look() }
    if (!s.door) { console.log('NO KEY at the door of', N, JSON.stringify({ x: s.x - s.s, y: s.y, scene: s.scene })); await shot(`${N}x`); break }
    await key('Enter'); let wrote = 0, idle = 0, last = ''
    for (let k = 0; k < 900; k++) {
      s = await look(); const can = t => s.prompts.some(q => q.includes(t)), now = JSON.stringify([s.prompts, s.tickets, s.code, s.glim, s.owner, s.answer]); idle = now === last ? idle + 1 : 0; last = now
      if (!s.busy && k > 20) { console.log('left the program', N, 'level', s.level); break }
      if (idle > 160) { console.log('NOTHING HAPPENS', JSON.stringify(s).slice(0, 500)); await shot(`${N}x`); break }
      if (!s.open) { await T(8); continue }
      if (s.tickets.length) { await T(20); await key(String(Math.max(0, step.kind === 'leap' ? s.tickets.indexOf(step.right) : 0) + 1)); await T(16) }
      else if (s.answer) { await T(10); await p.keyboard.type('1'); await key('Enter'); await T(16) }
      else if (s.guess || can('Try that night')) { await T(10); if (s.guess) { await key('Meta+a'); await key('Backspace') } await p.keyboard.type(String(step.right)); await key('Enter'); await T(16) }
      else if (can('This one')) { await key('ArrowUp', step.lines); await key('ArrowDown', step.right); await T(6); await key('Enter'); await T(16) }
      else if (can('more') && can('less')) { for (const [j, v] of step.to.entries()) { if (j) await key('ArrowRight'); const d = v - step.from[j]; for (let q = 0; q < Math.abs(d); q++) { await key(d > 0 ? 'ArrowUp' : 'ArrowDown'); await T(3) } } await T(40) }
      else if (can('Light it')) { if (wrote++ > 2) { console.log('NOT ACCEPTED', JSON.stringify(s.code), s.machine, s.glim); await shot(`${N}x`); break } await T(12)
        if (step.holes) { for (const [j, t] of step.fills.entries()) { if (j) await key('Tab'); await p.keyboard.type(t) } } else await type(step.answers[0]); await T(12); await key('Meta+Enter'); await T(20) }
      else if (can('Climb it') || (can('Go on') && wrote)) { await T(24); say.push([N, 'end of the program', s.prompts.join('/'), s.owner]); if (shows.includes('c')) await shot(`${N}b`); await key('Enter')
        if (climb === 3) { if (shows.includes('f')) await film(`${N}f`, 230, +EACH); break }
        if (shows.includes('c')) await film(`${N}c`, 110, +EACH); else await T(620); await walkTo(climb + 1, `${N}u`); if (shows.includes('u')) await film(`${N}v`, 14, 8); else await T(60); break }
      else if (can('Go on')) { await T(20); await key('Enter'); await T(8) }
      else { if (idle % 5 === 4) await key('Shift'); await T(10) }
    }
  }
} catch (e) { console.log('BROKE', String(e.stack || e).slice(0, 600)); await shot('broke').catch(() => 0) }
for (const q of say) console.log(q.join(' | '))
console.log(count, 'pictures'); await p.close()
}
