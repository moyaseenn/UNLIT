import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
export const make = S => {
const { HOME, OUT, laps, v } = S
const GAME = 'file://' + HOME + '/UNLIT.html'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const since = l => l.t0 ? ((Date.now() - l.t0) / 1000).toFixed(1) : '-'
const note = (l, s) => fs.appendFileSync(HOME + '/timeline.log', `${new Date().toTimeString().slice(0, 8)} ${l.name} +${since(l)}s ${s}\n`)
const TEXT = () => fs.readFileSync(HOME + '/text.js', 'utf8')
const text = l => l.page.evaluate(TEXT())
const pos = l => l.page.evaluate('window.game?.world?.body ? [game.world.body.x, game.world.body.y] : null')
const at = b => b ? b.map(x => x.toFixed(2)).join(' / ') : 'nowhere'

const openPage = async (l, url, film) => {
  const p = l.page = await l.ctx.newPage()
  const c = l.cdp = await l.ctx.newCDPSession(p)
  await c.send('Emulation.setUserAgentOverride', { userAgent: l.ua, platform: l.platform, userAgentMetadata: { platform: l.os, platformVersion: l.os === 'Windows' ? '15.0.0' : '15.0.0', architecture: 'x86', model: '', mobile: false, brands: [{ brand: 'Chromium', version: v }, { brand: l.os === 'Windows' ? 'Microsoft Edge' : 'Google Chrome', version: v }] } })
  if (l.slow > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: l.slow })
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) { const s = m.type() + ' ' + m.text().slice(0, 300); l.log.push('+' + since(l) + 's ' + s); note(l, 'CONSOLE ' + s) } })
  p.on('pageerror', e => { const s = 'pageerror ' + e.message + ' ' + (e.stack ?? '').split('\n').slice(1, 4).join(' | '); l.log.push('+' + since(l) + 's ' + s); note(l, s) })
  p.on('dialog', d => { l.log.push('dialog ' + d.type() + ' ' + d.message()); d.accept().catch(() => {}) })
  p.on('crash', () => { l.log.push('PAGE CRASHED'); note(l, 'PAGE CRASHED') })
  p.on('websocket', w => { note(l, 'websocket ' + w.url()); w.on('close', () => note(l, 'websocket closed ' + w.url())) })
  p.on('download', d => { l.log.push('download ' + d.suggestedFilename()) })
  if (film) await run(l, 'rec', film, [])
  l.t0 = Date.now(); note(l, 'double click ' + url.slice(-60))
  await p.goto(url, { waitUntil: 'commit' })
}
const file = n => { const f = path.join(OUT, n); fs.mkdirSync(path.dirname(f), { recursive: true }); return f }
const run = async (l, cmd, arg, res) => {
  const p = l.page, say = s => res.push(l.name + ' ' + s)
  if (cmd === 'open') { await openPage(l, arg ? (arg.startsWith('?') ? GAME + arg : arg) : GAME); return }
  if (cmd === 'openrec') { const [n, u] = arg.split(' '); await openPage(l, u ? (u.startsWith('?') ? GAME + u : u) : GAME, n); return }
  if (cmd === 'wait') { await sleep(+arg); return }
  if (cmd === 'restore') { // the same saved game in a new browser (saves live only as long as my browser does)
    const q = await l.ctx.newPage(); await q.goto('file://' + HOME + '/blank.html'); const n = await q.evaluate(s => { const o = JSON.parse(s); for (const [k, v] of Object.entries(o)) localStorage.setItem(k, v); return Object.keys(o).length }, fs.readFileSync(HOME + '/save-' + arg.trim() + '-' + l.name + '.json', 'utf8')); await q.close(); say('save ' + arg.trim() + ' put back, ' + n + ' entries'); return }
  if (cmd === 'log') { say(l.log.splice(0).join('\n  ') || '(no errors)'); return }
  if (cmd === 'offline') { await l.ctx.setOffline(true); await l.cdp.send('Network.enable'); await l.cdp.send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0, packetLoss: 100 }).catch(e => say('cdp ' + e.message)); note(l, 'INTERNET GONE'); return }
  if (cmd === 'online') { await l.ctx.setOffline(false); await l.cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1, packetLoss: 0 }).catch(e => say('cdp ' + e.message)); note(l, 'INTERNET BACK'); return }
  if (!p || p.isClosed()) { say('the window is closed'); return }
  if (cmd === 'close') { note(l, 'closes the window'); await p.close({ runBeforeUnload: true }).catch(() => {}); await sleep(800); if (!p.isClosed()) { say('still open after closing?'); await p.close() } return }
  if (cmd === 'shot') { const f = file(arg.trim() + '-' + l.name + '.jpg'); const t = Date.now(); await p.screenshot({ path: f, type: 'jpeg', quality: 86, timeout: 60000 }); note(l, 'picture ' + path.basename(f) + ' (' + (Date.now() - t) + ' ms)'); return }
  if (cmd === 'png') { const f = file(arg.trim() + '-' + l.name + '.png'); await p.screenshot({ path: f, timeout: 60000 }); return }
  if (cmd === 'key') { const [k, ms] = arg.trim().split(' '); note(l, 'key ' + arg); if (k.includes('+')) await p.keyboard.press(k, { delay: 60 }); else { await p.keyboard.down(k); await sleep(+(ms || 70)); await p.keyboard.up(k) } return }
  if (cmd === 'keys') { const [k, n, gap] = arg.split(' '); note(l, 'keys ' + arg); for (let j = 0; j < +n; j++) { await p.keyboard.press(k, { delay: 40 }); await sleep(+(gap || 90)) } return }
  if (cmd === 'hold') { const [k, ms] = arg.split(' '); note(l, 'hold ' + arg); await p.keyboard.down(k); await sleep(+ms); await p.keyboard.up(k); return }
  if (cmd === 'down') { note(l, 'down ' + arg); await p.keyboard.down(arg.trim()); return }
  if (cmd === 'up') { await p.keyboard.up(arg.trim()); return }
  if (cmd === 'type') { note(l, 'type ' + arg); for (const c of arg) { await p.keyboard.type(c); await sleep(l.pace ?? 140) } return }
  if (cmd === 'pace') { l.pace = +arg; return }
  if (cmd === 'click') { const [x, y] = arg.split(/[ ,]+/).map(Number); note(l, 'click ' + arg); await p.mouse.move(x, y, { steps: 5 }); await sleep(120); await p.mouse.down(); await sleep(60); await p.mouse.up(); return }
  if (cmd === 'move') { const [x, y] = arg.split(/[ ,]+/).map(Number); await p.mouse.move(x, y, { steps: 8 }); return }
  if (cmd === 'wheel') { await p.mouse.wheel(0, +arg); return }
  if (cmd === 'full') { await p.screenshot({ path: file(arg.trim() + '-' + l.name + '.jpg'), type: 'jpeg', quality: 86, fullPage: true }); return }
  if (cmd === 'press') { // click the word I read on the screen
    const q = await p.evaluate(w => { const r = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let part = null; while (r.nextNode()) { const n = r.currentNode; const t = n.textContent.trim(); if (t !== w && !(t.includes(w) && !part)) continue; const g = document.createRange(); g.selectNodeContents(n); const b = g.getBoundingClientRect(); if (b.width > 1 && getComputedStyle(n.parentElement).visibility !== 'hidden') { const m = [b.left + b.width / 2, b.top + b.height / 2]; if (t === w) return m; part = m } } return part }, arg.trim())
    if (!q) say('I do not see "' + arg.trim() + '"'); else { note(l, 'click on "' + arg.trim() + '" ' + q.map(Math.round)); await p.mouse.move(q[0], q[1], { steps: 5 }); await sleep(120); await p.mouse.down(); await sleep(60); await p.mouse.up() } return }
  if (cmd === 'walk' || cmd === 'jump') { // the key goes down for real; the finger lets go in the picture in which I'm there (the Mac is too busy for a hand from outside)
    const b = await pos(l); if (!b) { say('nobody to walk'); return }
    const [xs, max] = arg.split(' '), x = +xs, right = x > b[0], K = right ? 'ArrowRight' : 'ArrowLeft', t = Date.now(); note(l, cmd + ' to ' + x + ' from ' + at(b))
    if (Math.abs(x - b[0]) < 0.3) { say(cmd + ' ' + x + ': already there'); return }
    const there = p.evaluate(([x, right, K, jump, max]) => new Promise(done => {
      const t0 = performance.now(); let last = null, lt = t0
      const up = (key, code) => { const e = new KeyboardEvent('keyup', { key, code, bubbles: true }); (document.activeElement ?? document.body).dispatchEvent(e) }
      const look = () => { const n = performance.now(), b = window.game.world.body.x
        const over = right ? b >= x - 0.3 : b <= x + 0.3
        if (last === null || Math.abs(b - last) > 0.03) { last = b; lt = n }
        if (over || n - lt > 3500 || n - t0 > max * 1000) { up(K, K); if (jump) up(' ', 'Space'); done(over ? '' : n - lt > 3500 ? ' (something is in the way)' : ' (too long)') } else requestAnimationFrame(look) }
      requestAnimationFrame(look)
    }), [x, right, K, cmd === 'jump', +(max || 40)])
    if (cmd === 'jump') await p.keyboard.down('Space')
    await p.keyboard.down(K); const why = await there; await p.keyboard.up(K); if (cmd === 'jump') await p.keyboard.up('Space')
    await sleep(400); say(cmd + ' ' + x + ': ' + at(await pos(l)) + why + ' in ' + ((Date.now() - t) / 1000).toFixed(1) + 's'); return }
  if (cmd === 'seek') { // walk that way until something new can be read (a key sign, somebody talking), then let go in that picture
    const [dir, max] = arg.split(' '); const K = dir === 'left' ? 'ArrowLeft' : 'ArrowRight', t = Date.now(); note(l, 'walks ' + dir)
    const there = p.evaluate(([src, K, max]) => new Promise(done => {
      const clean = s => s.split('\n').filter(x => !/  (Mo|Mia|← ?Mo|Mo ?→|← ?Mia|Mia ?→)$/.test(x) && !/  (← )?→ (walk|run)|walk .*jump/.test(x)).map(x => x.replace(/^\S+  /, '')).join('|')
      const t0 = performance.now(), old = clean(eval(src)); let last = null, lt = t0, n = 0
      const look = () => { const now = performance.now(), b = window.game.world.body.x
        if (last === null || Math.abs(b - last) > 0.03) { last = b; lt = now }
        const s = ++n % 3 ? old : clean(eval(src)); const why = s && s !== old ? 'reads: ' + s.slice(0, 240) : now - lt > 3500 ? 'something is in the way' : now - t0 > max * 1000 ? 'nothing new' : ''
        if (why) { (document.activeElement ?? document.body).dispatchEvent(new KeyboardEvent('keyup', { key: K, code: K, bubbles: true })); done(why) } else requestAnimationFrame(look) }
      requestAnimationFrame(look)
    }), [TEXT(), K, +(max || 12)])
    await p.keyboard.down(K); const why = await there; await p.keyboard.up(K); await sleep(350); say('seek ' + dir + ': ' + why + ', at ' + at(await pos(l)) + ' in ' + ((Date.now() - t) / 1000).toFixed(1) + 's'); return }
  if (cmd === 'pos') { say(at(await pos(l))); return }
  if (cmd === 'text') { say('sees:\n' + await text(l)); return }
  if (cmd === 'until') { const [w, s] = arg.split('|'); const t = Date.now(); while (Date.now() - t < +(s || 20) * 1000) { if ((await text(l)).includes(w)) { say('sees "' + w + '" after ' + ((Date.now() - t) / 1000).toFixed(1) + 's'); note(l, 'sees "' + w + '"'); return } await sleep(60) } say('never saw "' + w + '" in ' + (s || 20) + 's'); return }
  if (cmd === 'gone') { const [w, s] = arg.split('|'); const t = Date.now(); while (Date.now() - t < +(s || 20) * 1000) { if (!(await text(l)).includes(w)) { say('"' + w + '" gone after ' + ((Date.now() - t) / 1000).toFixed(1) + 's'); return } await sleep(60) } say('"' + w + '" still there after ' + (s || 20) + 's'); return }
  if (cmd === 'settle') { const max = +(arg || 15) * 1000, t = Date.now(); let old = null, s = Date.now(); while (Date.now() - t < max) { const n = await text(l); if (n !== old) { old = n; s = Date.now() } else if (Date.now() - s > 1500) break; await sleep(100) } say('quiet after ' + ((Date.now() - t) / 1000).toFixed(1) + 's'); return }
  if (cmd === 'rec') { // every picture the laptop really shows, with its time
    const dir = file('film/' + arg.trim() + '-' + l.name + '/x').slice(0, -2); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
    const r = l.rec = { dir, t0: null, n: 0 }
    r.on = async e => { const ts = e.metadata.timestamp * 1000; r.t0 ??= ts; fs.writeFileSync(dir + '/' + String(Math.round(ts - r.t0)).padStart(6, '0') + '.jpg', Buffer.from(e.data, 'base64')); r.n++; l.cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {}) }
    l.cdp.on('Page.screencastFrame', r.on); note(l, 'film starts ' + arg); await l.cdp.send('Page.startScreencast', { format: 'jpeg', quality: 78, everyNthFrame: 1 }); return }
  if (cmd === 'stop') { if (!l.rec) { say('no film'); return } await l.cdp.send('Page.stopScreencast'); l.cdp.off('Page.screencastFrame', l.rec.on); say('film: ' + l.rec.n + ' pictures in ' + l.rec.dir.split('/').pop()); note(l, 'film ends'); l.rec = null; return }
  if (cmd === 'tick') { for (let left = +arg; left > 0; left -= 10) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(10, left)); await sleep(3) } return }
  if (cmd === 'row') { // picture by picture with the clock standing still: row name count ticksBetween
    const [name, n, k] = arg.split(' '); const dir = file('film/' + name + '-' + l.name + '/x').slice(0, -2); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
    for (let i = 0; i < +n; i++) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, +(k || 4)); await p.screenshot({ path: dir + '/' + String(Math.round(i * (k || 4) * 1000 / 60)).padStart(6, '0') + '.jpg', type: 'jpeg', quality: 80 }) } say('row ' + name + ' ' + n); return }
  if (cmd === 'eval') { say(JSON.stringify(await p.evaluate(arg))); return }
  if (cmd === 'size') { const [w, h] = arg.split(' ').map(Number); await p.setViewportSize({ width: w, height: h }); return }
  if (cmd === 'backup') { const s = await p.evaluate('JSON.stringify(Object.fromEntries(Object.entries(localStorage)))'); fs.writeFileSync(HOME + '/save-' + arg.trim() + '-' + l.name + '.json', s); say('storage copied, ' + s.length + ' letters'); return }
  say('? ' + cmd)
}
const desk = async (name, res) => { // both screens at the same moment, side by side on one picture (and each one in full size)
  if (!S.desk) { S.desk = await S.browser.newPage({ viewport: { width: 1886, height: 590 } }); await S.desk.goto('file://' + HOME + '/desk.html') }
  await Promise.all(['A', 'B'].map(n => laps[n].page && !laps[n].page.isClosed() ? run(laps[n], 'shot', name, res) : null))
  await S.desk.evaluate(async ([a, b]) => { for (const [i, u] of [['A', a], ['B', b]]) { const g = document.getElementById(i); g.style.visibility = u ? '' : 'hidden'; if (u) { g.src = u; await g.decode() } } }, ['A', 'B'].map(n => laps[n].page && !laps[n].page.isClosed() ? 'file://' + OUT + '/' + name + '-' + n + '.jpg?' + Date.now() : null))
  await S.desk.screenshot({ path: file(name + '.jpg'), type: 'jpeg', quality: 85 })
}
const one = async (line, res) => { // "A key Enter", "AB shot x", "desk x"
  if (line.trim().startsWith('desk ')) { await desk(line.trim().slice(5), res); return }
  const m = line.trim().match(/^(AB|A|B) (\S+) ?([\s\S]*)$/); if (!m) { res.push('? ' + line); return }
  const limit = ['wait', 'until', 'gone', 'walk', 'jump', 'seek', 'row', 'tick', 'hold'].includes(m[2]) ? 400000 : 100000
  await Promise.all([...m[1]].map(async n => { try { await Promise.race([run(laps[n], m[2], m[3], res), sleep(limit).then(() => { throw new Error('took longer than ' + limit / 1000 + ' s') })]) } catch (e) { res.push('ERR ' + n + ' ' + m[2] + ' ' + m[3] + ': ' + e.message.slice(0, 300)) } }))
}
const script = async (b, res) => {
  for (const line of b.split('\n').map(s => s.replace(/\r$/, '')).filter(s => s.trim())) {
    if (line.trim() === 'quit') { res.push('bye'); setTimeout(async () => { await S.browser.close(); process.exit(0) }, 100); return }
    // things on one line with || between them happen at the same time; inside of one of them ;; means one after the other
    await Promise.all(line.split(' || ').map(async part => { for (const c of part.split(' ;; ')) await one(c, res) }))
  }
  for (const l of Object.values(laps)) if (l.log.length) res.push('CONSOLE ' + l.name + ': ' + l.log.splice(0).slice(0, 8).join('\n   '))
}
return { script }
}
