// The game with its clock standing still (&film): it only moves on while I wait, walk or press keys.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
const HOME = '/private/tmp/claude-501/s/257038339302/scratchpad/drive2'
const SOCK = HOME + '/s.sock', PROFILE = HOME + '/' + (process.env.PROF ?? 'profile')
const OUT = '/Users/yaseenmo/Developer/unlit-try/shots/beginner'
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
const st = { film: false }
let L = null, seen = 0
const logic = async () => { const m = fs.statSync(HOME + '/logic.mjs').mtimeMs; if (m !== seen) { L = (await import(HOME + '/logic.mjs?v=' + m)).make({ p, ctx, log, OUT, FILE, HOME, st }); seen = m } return L }
await (await logic()).open(start)
try { fs.unlinkSync(SOCK) } catch {}
let chain = Promise.resolve()
http.createServer((req, resp) => {
  let b = ''
  req.on('data', d => b += d)
  req.on('end', () => {
    chain = chain.then(async () => {
      const res = []
      for (const line of b.split('\n').map(s => s.replace(/\r$/, '')).filter(s => s.trim())) {
        try { await (await logic()).run(line, res) } catch (e) { res.push('ERR ' + line + ' ' + e.message.slice(0, 300)) }
      }
      if (log.length) res.push('CONSOLE: ' + log.splice(0).slice(0, 6).join('\n'))
      resp.end(res.join('\n') + '\n')
    })
  })
}).listen(SOCK, () => console.log('up'))
