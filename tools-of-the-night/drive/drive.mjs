// One Chromium that stays open. Commands come in over a unix socket, one per line.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const SOCK = '/private/tmp/claude-501/s/257038339302/scratchpad/drive/s.sock'
const PROFILE = '/private/tmp/claude-501/s/257038339302/scratchpad/drive/profile'
const OUT = '/Users/yaseenmo/Developer/unlit-try/shots/beginner'
const W = +(process.env.W ?? 1366), H = +(process.env.H ?? 768)
const url = process.argv[2] ?? 'file:///Users/yaseenmo/Developer/unlit/dist/UNLIT.html?full'
const ctx = await chromium.launchPersistentContext(PROFILE, {
  headless: true, viewport: { width: W, height: H }, deviceScaleFactor: 1,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'],
})
const p = ctx.pages()[0] ?? await ctx.newPage()
const log = []
p.on('console', m => { if (['error', 'warning'].includes(m.type())) log.push(m.type() + ' ' + m.text().slice(0, 400)) })
p.on('pageerror', e => log.push('pageerror ' + e.message + ' ' + (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
await p.goto(url)
const TEXT = `(() => {
  // only what a person can see: text whose middle is really on top on the screen
  const out = []
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const seen = new Set()
  while (walk.nextNode()) {
    const n = walk.currentNode
    const t = n.textContent.replace(/\\u00a0/g, ' ')
    if (!t.trim()) continue
    const r = document.createRange(); r.selectNodeContents(n)
    const b = r.getBoundingClientRect()
    if (b.width < 1 || b.height < 1) continue
    if (b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue
    let e = n.parentElement, op = 1, hid = false
    for (let q = e; q; q = q.parentElement) { const s = getComputedStyle(q); op *= +s.opacity; if (s.visibility === 'hidden' || s.display === 'none') hid = true }
    if (hid || op < 0.15) continue
    out.push({ y: Math.round(b.top), x: Math.round(b.left), h: b.height, t, tag: e.tagName })
  }
  // join pieces on the same line
  out.sort((a, b) => Math.abs(a.y - b.y) > 6 ? a.y - b.y : a.x - b.x)
  let lines = [], cur = null
  for (const o of out) {
    if (cur && Math.abs(cur.y - o.y) <= 6) { cur.t += (/\\s$/.test(cur.t) || /^\\s/.test(o.t) ? '' : ' ') + o.t }
    else { cur = { y: o.y, x: o.x, t: o.t }; lines.push(cur) }
  }
  return lines.map(l => l.x + ',' + l.y + '  ' + l.t).join('\\n')
})()`
const run = async (line, res) => {
  const i = line.indexOf(' ')
  const cmd = i < 0 ? line : line.slice(0, i), arg = i < 0 ? '' : line.slice(i + 1)
  if (cmd === 'wait') await p.waitForTimeout(+arg)
  else if (cmd === 'shot') { const f = path.join(OUT, arg.trim() + '.jpg'); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot({ path: f, type: 'jpeg', quality: 82 }); res.push('shot ' + f) }
  else if (cmd === 'clip') { const [name, x, y, w, h] = arg.split(' '); const f = path.join(OUT, name + '.png'); fs.mkdirSync(path.dirname(f), { recursive: true }); await p.screenshot({ path: f, clip: { x: +x, y: +y, width: +w, height: +h } }); res.push('shot ' + f) }
  else if (cmd === 'key') await p.keyboard.press(arg.trim())
  else if (cmd === 'keys') { const [k, n, gap] = arg.split(' '); for (let j = 0; j < +n; j++) { await p.keyboard.press(k); await p.waitForTimeout(+(gap ?? 60)) } }
  else if (cmd === 'hold') { const [k, ms] = arg.split(' '); await p.keyboard.down(k); await p.waitForTimeout(+ms); await p.keyboard.up(k) }
  else if (cmd === 'down') await p.keyboard.down(arg.trim())
  else if (cmd === 'up') await p.keyboard.up(arg.trim())
  else if (cmd === 'type') await p.keyboard.type(arg.replace(/\\n/g, '\n'), { delay: 25 })
  else if (cmd === 'click') { const [x, y] = arg.split(/[ ,]+/).map(Number); await p.mouse.click(x, y) }
  else if (cmd === 'move') { const [x, y] = arg.split(/[ ,]+/).map(Number); await p.mouse.move(x, y, { steps: 8 }) }
  else if (cmd === 'drag') { const [x, y, x2, y2] = arg.split(/[ ,]+/).map(Number); await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move(x2, y2, { steps: 12 }); await p.mouse.up() }
  else if (cmd === 'wheel') { const [dx, dy] = arg.split(/[ ,]+/).map(Number); await p.mouse.wheel(dx, dy) }
  else if (cmd === 'text') res.push(await p.evaluate(TEXT))
  else if (cmd === 'eval') res.push(JSON.stringify(await p.evaluate(arg)))
  else if (cmd === 'until') await p.waitForFunction(arg, null, { timeout: 20000 }).catch(() => res.push('until failed: ' + arg))
  else if (cmd === 'goto') { await p.goto(arg.trim()); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }).catch(e => res.push('not ready ' + e.message)) }
  else if (cmd === 'size') { const [w, h] = arg.split(' ').map(Number); await p.setViewportSize({ width: w, height: h }) }
  else if (cmd === 'log') { res.push(log.splice(0).join('\n') || '(no errors)') }
  else if (cmd === 'quit') { res.push('bye'); setTimeout(async () => { await ctx.close(); process.exit(0) }, 100) }
  else res.push('? ' + line)
}
try { fs.unlinkSync(SOCK) } catch {}
let chain = Promise.resolve()
http.createServer((req, resp) => {
  let body = ''
  req.on('data', d => body += d)
  req.on('end', () => {
    chain = chain.then(async () => {
      const res = []
      for (const line of body.split('\n').map(s => s.replace(/\r$/, '')).filter(s => s.trim())) {
        try { await run(line, res) } catch (e) { res.push('ERR ' + line + ' ' + e.message.slice(0, 300)) }
      }
      if (log.length) res.push('CONSOLE: ' + log.splice(0).slice(0, 6).join('\n'))
      resp.end(res.join('\n') + '\n')
    })
  })
}).listen(SOCK, () => console.log('up'))
