// The game with its clock standing still (&film): it only moves on while I wait, walk or press keys.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const HOME = '/private/tmp/claude-501/s/257038339302/scratchpad/drive3'
const SOCK = HOME + '/s.sock', PROFILE = HOME + '/profile'
const OUT = '/Users/yaseenmo/Developer/unlit-try/shots/beginner66'
const W = +(process.env.W ?? 1366), H = +(process.env.H ?? 768)
const FILE = 'file:///Users/yaseenmo/Developer/unlit/dist/UNLIT.html'
const start = process.argv[2] ?? '?full&film'
const ctx = await chromium.launchPersistentContext(PROFILE, {
  headless: true, viewport: { width: W, height: H }, deviceScaleFactor: 1,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
})
const p = ctx.pages()[0] ?? await ctx.newPage()
const log = []
p.on('console', m => { if (['error', 'warning'].includes(m.type())) log.push(m.type() + ' ' + m.text().slice(0, 300)) })
p.on('pageerror', e => log.push('pageerror ' + e.message + ' ' + (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
let film = false
const open = async u => {
  const url = u.startsWith('file:') ? u : FILE + u
  film = /[?&]film/.test(url)
  await p.goto(url); await p.waitForFunction('window.ready' + (film ? ' && window.tick' : ''), null, { timeout: 120000 })
}
// n steps of 1/60 second
const go = async n => {
  if (!film) return p.waitForTimeout(n * 1000 / 60)
  if (n > 8) await p.evaluate(() => { if (window.game?.world) window.game.world.every = 8 })
  if (n > 8) { for (let left = n; left > 0; left -= 10) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 30) }, Math.max(1, Math.round(Math.min(10, left) / 2))); await p.waitForTimeout(1) } return }
  for (let left = n; left > 0; left -= 15) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(15, left)); await p.waitForTimeout(2) }
}
const fresh = async () => { if (film) await p.evaluate(() => { if (window.game?.world) window.game.world.every = 1; window.tick(1 / 60); window.tick(1 / 60) }) }
const ms = v => go(Math.max(1, Math.round(+v * 60 / 1000)))
const TEXT = fs.readFileSync(HOME + '/text.js', 'utf8')
const text = () => p.evaluate(fs.readFileSync(HOME + '/text.js', 'utf8'))
const body = () => p.evaluate('[game.world.body.x, game.world.body.y]')
const at = b => b.map(v => v.toFixed(2)).join(' / ')
// walk or jump until I'm at x: my finger lets go in the very tick she's there
const move = async (x, jump) => {
  let b = await body(); const right = x > b[0], K = right ? 'ArrowRight' : 'ArrowLeft'
  if (jump) await p.keyboard.down('Space')
  await p.keyboard.down(K)
  let last = b[0], still = 0
  for (let i = 0; i < 900; i++) {
    await p.evaluate('window.tick(1/60)'); b = await body()
    if (right ? b[0] >= x - 0.22 : b[0] <= x + 0.22) break
    if (Math.abs(b[0] - last) < 0.002) { if (++still > 40) break } else still = 0
    last = b[0]
    if (i % 15 === 14) await p.waitForTimeout(2)
  }
  await p.keyboard.up(K); if (jump) await p.keyboard.up('Space')
  await go(jump ? 45 : 18)
  return at(await body())
}
// walk towards x and stop as soon as an Enter sign (or somebody's talking) shows
const seek = async x => {
  let b = await body(); const right = x > b[0], K = right ? 'ArrowRight' : 'ArrowLeft'
  const shows = async () => /(^|\n)\S+  (Enter|.*Enter Go on)/.test(await text())
  if (await shows()) return 'Enter shows here, ' + at(b)
  await p.keyboard.down(K)
  let last = b[0], still = 0, found = false
  for (let i = 0; i < 900; i++) {
    await p.evaluate('window.tick(1/60)'); b = await body()
    if (right ? b[0] >= x - 0.22 : b[0] <= x + 0.22) break
    if (Math.abs(b[0] - last) < 0.002) { if (++still > 40) break } else still = 0
    last = b[0]
    if (i % 5 === 4 && await shows()) { found = true; break }
  }
  await p.keyboard.up(K); await go(18); b = await body()
  return (found || await shows() ? 'Enter shows at ' : 'no Enter, ') + at(b)
}
// go on until nothing that can be read changes any more
const shots = []
let CALM = 100, seen = new Set()
const settle = async (max = 20) => {
  let old = '', same = 0, n = 0
  while (n < max * 60) { await go(10); n += 10; const t = (await text()).replace(/^\S+  /gm, ''); if (t === old && !/ Faster/.test(t)) { same += 10; if (same >= CALM) break } else if (t === old) { /* it still runs */ } else { same = 0; old = t } }
  return n
}
const run = async (line, res) => {
  const i = line.indexOf(' ')
  const cmd = i < 0 ? line : line.slice(0, i), arg = i < 0 ? '' : line.slice(i + 1)
  if (cmd === 'wait') await ms(arg)
  else if (cmd === 'tick') await go(+arg)
  else if (cmd === 'settle') res.push('settled after ' + ((await settle(+(arg || 20))) / 60).toFixed(1) + ' s')
  else if (cmd === 'shot') { await fresh(); const f = path.join(OUT, arg.trim() + '.jpg'); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot({ path: f, type: 'jpeg', quality: 84 }) }
  else if (cmd === 'clip') { await fresh(); const [name, x, y, w, h] = arg.split(' '); const f = path.join(OUT, name + '.png'); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot({ path: f, clip: { x: +x, y: +y, width: +w, height: +h } }) }
  else if (cmd === 'key') { const k = arg.trim(); if (k.includes('+')) { await p.keyboard.press(k); await go(3) } else { await p.keyboard.down(k); await go(4); await p.keyboard.up(k); await go(2) } }
  else if (cmd === 'keys') { const [k, n] = arg.split(' '); for (let j = 0; j < +n; j++) { await p.keyboard.press(k); await go(2) } }
  else if (cmd === 'hold') { const [k, t] = arg.split(' '); await p.keyboard.down(k); await ms(t); await p.keyboard.up(k) }
  else if (cmd === 'down') await p.keyboard.down(arg.trim())
  else if (cmd === 'up') await p.keyboard.up(arg.trim())
  else if (cmd === 'type') { for (const c of arg) { await p.keyboard.type(c); await go(1) } }
  else if (cmd === 'click') { const [x, y] = arg.split(/[ ,]+/).map(Number); await p.mouse.move(x, y); await go(2); await p.mouse.down(); await go(2); await p.mouse.up(); await go(2) }
  else if (cmd === 'press') { // click the word I read on the screen, wherever it stands
    const q = await p.evaluate(w => { const r = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (r.nextNode()) { const n = r.currentNode; if (n.textContent.trim() !== w) continue; const g = document.createRange(); g.selectNodeContents(n); const b = g.getBoundingClientRect(); if (b.width > 1 && getComputedStyle(n.parentElement).visibility !== 'hidden') return [b.left + b.width / 2, b.top + b.height / 2] } return null }, arg.trim())
    if (!q) res.push('I do not see "' + arg.trim() + '"'); else { await p.mouse.move(q[0], q[1]); await go(2); await p.mouse.down(); await go(2); await p.mouse.up(); await go(2) }
  }
  else if (cmd === 'move') { const [x, y] = arg.split(/[ ,]+/).map(Number); await p.mouse.move(x, y, { steps: 6 }); await go(2) }
  else if (cmd === 'walk') res.push('walk ' + arg + ': ' + await move(+arg, false))
  else if (cmd === 'jump') { if (arg === 'up') { await p.keyboard.down('Space'); await go(26); await p.keyboard.up('Space'); await go(50); res.push('jump: ' + at(await body())) } else res.push('jump ' + arg + ': ' + await move(+arg, true)) }
  else if (cmd === 'goon') { // read every page and press Enter as long as it says Go on; only what's new on each page
    const [name, max] = arg.split(' ')
    let old = new Set()
    for (let k = 1; k <= +(max || 9); k++) {
      await settle(14); const t = await text(); const lines = t.split('\n').map(l => l.replace(/^\S+  /, ''))
      res.push('--- ' + k + '\n' + lines.filter(l => !old.has(l)).join('\n')); old = new Set(lines)
      if (name) { await fresh(); const f = path.join(OUT, name + '-' + k + '.jpg'); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot({ path: f, type: 'jpeg', quality: 84 }) }
      if (!/Enter Go on/.test(t)) break
      await p.keyboard.down('Enter'); await go(4); await p.keyboard.up('Enter'); await go(2)
    }
  }
  else if (cmd === 'await') { // let the game go on until this can be read (at most about 40 s of game)
    let k = 0; for (; k < 200 && !(await text()).includes(arg); k++) await go(12)
    res.push(k < 200 ? 'read after ' + (k / 5).toFixed(1) + ' s: ' + arg : 'NEVER CAME: ' + arg)
  }
  else if (cmd === 'pages') { // read on as long as it only says Go on
    const [name, max] = arg.split(' ')
    for (let k = 1; k <= +(max || 8); k++) {
      await settle(16); const t = await text(), l = t.split('\n'), key = q => q.replace(/^\S+  /, ''); const news = l.filter(q => !seen.has(key(q))); seen = new Set(l.map(key))
      res.push('--- ' + name + k + '\n' + news.join('\n')); shots.push(name + k)
      await fresh(); const f = path.join(OUT, name + k + '.jpg'); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot({ path: f, type: 'jpeg', quality: 84 })
      if (!/Enter Go on/.test(t)) break
      await p.keyboard.down('Enter'); await go(4); await p.keyboard.up('Enter'); await go(2)
    }
  }
  else if (cmd === 'seek') res.push(await seek(+arg))
  else if (cmd === 'pos') res.push(at(await body()))
  else if (cmd === 'calm') CALM = +arg
  else if (cmd === 'news') { const t = await text(), l = t.split('\n'), key = q => q.replace(/^\S+  /, ''); const fresh = l.filter(q => !seen.has(key(q))); seen = new Set(l.map(key)); res.push(fresh.join('\n') || '(nothing new)') }
  else if (cmd === 'text') { const t = await text(); seen = new Set(t.split('\n').map(q => q.replace(/^\S+  /, ''))); res.push(t) }
  else if (cmd === 'eval') res.push(String(JSON.stringify(await p.evaluate(arg))).slice(0, 3000))
  else if (cmd === 'goto') await open(arg.trim())
  else if (cmd === 'size') { const [w, h] = arg.split(' ').map(Number); await p.setViewportSize({ width: w, height: h }); await go(5) }
  else if (cmd === 'log') res.push(log.splice(0).join('\n') || '(no errors)')
  else if (cmd === 'quit') { res.push('bye'); setTimeout(async () => { await ctx.close(); process.exit(0) }, 100) }
  else res.push('? ' + line)
}
await open(start)
try { fs.unlinkSync(SOCK) } catch {}
let chain = Promise.resolve()
http.createServer((req, resp) => {
  let b = ''
  req.on('data', d => b += d)
  req.on('end', () => {
    chain = chain.then(async () => {
      const res = []
      for (const line of b.split('\n').map(s => s.replace(/\r$/, '')).filter(s => s.trim())) {
        try { await run(line, res) } catch (e) { res.push('ERR ' + line + ' ' + e.message.slice(0, 300)) }
      }
      if (log.length) res.push('CONSOLE: ' + log.splice(0).slice(0, 6).join('\n'))
      resp.end(res.join('\n') + '\n')
    })
  })
}).listen(SOCK, () => console.log('up'))
