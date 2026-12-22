// Two laptops in one browser: A is Mo's, B is the sister's. Real clock, real keys.
// Commands come over a socket, see hands.mjs. "A key Enter", "B type hi", "AB shot name", "A hold ArrowRight 900 || B hold ArrowLeft 900"
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import http from 'node:http'
import fs from 'node:fs'
const HOME = '/private/tmp/claude-501/s/257038339302/scratchpad/drive5'
const SOCK = HOME + '/s.sock'
const OUT = '/Users/yaseenmo/Developer/unlit-try/shots/fresh-two'
const browser = await chromium.launch({ headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const v = browser.version().split('.')[0]
const WIN = `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v}.0.0.0 Safari/537.36 Edg/${v}.0.0.0`
const MAC = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${v}.0.0.0 Safari/537.36`
const S = { browser, HOME, OUT, v, laps: {} }
S.laps.A = { name: 'A', log: [], w: 1440, h: 900, slow: 1, ua: MAC, platform: 'MacIntel', os: 'macOS' }
S.laps.B = { name: 'B', log: [], w: 1366, h: 768, slow: +(process.env.SLOW ?? 2), ua: WIN, platform: 'Win32', os: 'Windows' }
for (const l of Object.values(S.laps)) l.ctx = await browser.newContext({ viewport: { width: l.w, height: l.h }, deviceScaleFactor: 1, userAgent: l.ua })
let H = null, seen = 0
const hands = async () => { const m = fs.statSync(HOME + '/hands.mjs').mtimeMs; if (m !== seen) { H = (await import(HOME + '/hands.mjs?v=' + m)).make(S); seen = m } return H }
try { fs.unlinkSync(SOCK) } catch {}
let chain = Promise.resolve()
http.createServer((req, resp) => {
  let b = ''
  req.on('data', d => b += d)
  req.on('end', () => {
    chain = chain.then(async () => {
      const res = []
      try { await (await hands()).script(b, res) } catch (e) { res.push('ERR ' + e.message.slice(0, 500)) }
      resp.end(res.join('\n') + '\n')
    })
  })
}).listen(SOCK, () => console.log('up ' + browser.version()))
process.on('uncaughtException', e => console.log('uncaught ' + e.message))
process.on('unhandledRejection', e => console.log('unhandled ' + (e?.message ?? e)))
