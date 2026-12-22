// A new player's hands: one browser stays open, commands come in over a socket, one per line.
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import http from 'node:http'
import fs from 'node:fs'
const HOME = '/private/tmp/claude-501/s/257038339302/scratchpad/drive4'
const NAME = process.env.NAME ?? 'a'
const SOCK = HOME + '/' + NAME + '.sock', PROFILE = HOME + '/' + (process.env.PROF ?? 'profile')
const W = +(process.env.W ?? 1366), H = +(process.env.H ?? 768)
const ctx = await chromium.launchPersistentContext(PROFILE, {
  headless: true, viewport: { width: W, height: H }, deviceScaleFactor: 1,
  args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required'],
})
const p = ctx.pages()[0] ?? await ctx.newPage()
const log = []
p.on('console', m => { if (['error', 'warning'].includes(m.type())) log.push(new Date().toTimeString().slice(0,8) + ' ' + m.type() + ' ' + m.text().slice(0, 400)) })
p.on('pageerror', e => log.push(new Date().toTimeString().slice(0,8) + ' pageerror ' + e.message + ' ' + (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
p.on('crash', () => log.push('PAGE CRASHED'))
p.on('dialog', async d => { log.push('dialog ' + d.type() + ': ' + d.message()); await d.accept().catch(() => {}) })
const st = {}
let L = null, seen = 0
const logic = async () => { const m = fs.statSync(HOME + '/hands.mjs').mtimeMs; if (m !== seen) { L = (await import(HOME + '/hands.mjs?v=' + m)).make({ p, ctx, log, HOME, st }); seen = m } return L }
try { fs.unlinkSync(SOCK) } catch {}
let chain = Promise.resolve()
http.createServer((req, resp) => {
  let b = ''
  req.on('data', d => b += d)
  req.on('end', () => {
    chain = chain.then(async () => {
      const res = []
      for (const line of b.split('\n').map(s => s.replace(/\r$/, '')).filter(s => s.trim())) {
        try { await (await logic()).run(line, res) } catch (e) { res.push('ERR ' + line + ' ' + e.message.slice(0, 400)) }
      }
      if (log.length) { fs.appendFileSync(HOME + '/console.log', log.join('\n') + '\n'); res.push('CONSOLE: ' + log.splice(0).slice(0, 8).join('\n')) }
      resp.end(res.join('\n') + '\n')
    })
  })
}).listen(SOCK, () => console.log('up'))
