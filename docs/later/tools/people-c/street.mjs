// street.mjs plan.json : the real page with &film, one tick a picture. plan: { page, size, dpr, port, steps: [ {tick:n} {down:key} {up:key} {key:key} {type:text} {wait:ms} {js:code} {till:code,most:n} {shot:file, clip?:[w,h,dx,dy]} {each:every,n,name,clip?} {bake:'drop'} {goto:page} ] }
// clip: a piece of w x h CSS pixels round the middle of her body, pushed by dx, dy
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'; import { execSync } from 'node:child_process'
const plan = JSON.parse(readFileSync(process.argv[2], 'utf8')), [w, h] = plan.size ?? [1366, 768]
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: plan.dpr ?? 1 })
p.setDefaultNavigationTimeout(180000)
p.on('pageerror', e => console.log('page error:', String(e.stack ?? e).slice(0, 700))); p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 300)) })
mkdirSync('s', { recursive: true })
// the painted sheets come straight from the frozen copy: the server remembers how long a file was, and cuts a newer one off
if (!plan.port) await p.route('**/assets/paint/*', r => { const name = new URL(r.request().url()).pathname.split('/').pop(); return r.fulfill({ path: `/private/tmp/claude-501/s/257038339302/scratchpad/frozen/public/assets/paint/${name}` }).catch(() => r.continue()) })
const go = async n => { for (let left = n; left > 0; left -= 20) { await p.evaluate(k => { for (let i = 0; i < k; i++) window.tick(1 / 60) }, Math.min(20, left)); await p.waitForTimeout(3) } }
const shot = async (file, clip) => {
  if (!clip) return p.screenshot({ path: file })
  const c = await p.evaluate(() => { const q = window.game.world.kid.group.position, a = window.game.world.project([q.x, q.y + 0.7, q.z]); return [a.x, a.y] })
  const x = Math.max(0, Math.min(w - clip[0], c[0] - clip[0] / 2 + (clip[2] ?? 0))), y = Math.max(0, Math.min(h - clip[1], c[1] - clip[1] / 2 + (clip[3] ?? 0)))
  return p.screenshot({ path: file, clip: { x, y, width: clip[0], height: clip[1] } })
}
try {
  const page = async at => { await p.goto(`http://127.0.0.1:${plan.port ?? 4194}/?film&full&${at}`); await p.waitForFunction('window.ready && window.tick', null, { timeout: 90000 }) }
  // paints a sheet anew (dev/life.html) and puts it where my copy and the frozen copy look for it
  const bake = async who => { await p.goto(`http://127.0.0.1:${plan.port ?? 4194}/dev/life.html?hold&who=${who}`); await p.waitForFunction('window.ready', null, { timeout: 60000 }); writeFileSync(`bake-${who}.png`, Buffer.from(await p.evaluate(w => window.sheet(w), who), 'base64')); execSync(`magick bake-${who}.png -quality 90 -define webp:method=6 bake-${who}.webp`); for (const to of ['/Users/yaseenmo/Developer/unlit-try/live/people-c', '/private/tmp/claude-501/s/257038339302/scratchpad/frozen']) execSync(`cp bake-${who}.webp ${to}/public/assets/paint/${who}.webp`); console.log('baked', who) }
  if (plan.page) await page(plan.page)
  for (const s of plan.steps) {
    if (s.bake) await bake(s.bake); if (s.goto) await page(s.goto)
    if (s.down) await p.keyboard.down(s.down); if (s.up) await p.keyboard.up(s.up); if (s.key) await p.keyboard.press(s.key); if (s.type) await p.keyboard.type(s.type); if (s.wait) await p.waitForTimeout(s.wait)
    if (s.js) { const r = await p.evaluate(c => { const r = new Function(c)(); return r === undefined ? null : JSON.parse(JSON.stringify(r)) }, s.js); if (r !== null) console.log(JSON.stringify(r).slice(0, 1200)) }
    if (s.tick) await go(s.tick)
    if (s.till) { let n = 0, ok = false; while (n < (s.most ?? 1200) && !(ok = await p.evaluate(s.till))) { await go(s.step ?? 6); n += s.step ?? 6 } console.log('till', s.till.slice(0, 60), ok ? `after ${n}` : 'NEVER') }
    if (s.shot) await shot(s.shot, s.clip)
    if (s.each) for (let i = 0; i < s.n; i++) { if (s.do) await p.evaluate(([c, i]) => new Function('i', c)(i), [s.do, i]); await go(s.each); await shot(`s/${s.name}-${String(i).padStart(2, '0')}.png`, s.clip); if (s.log) console.log(i, JSON.stringify(await p.evaluate(c => new Function(c)(), s.log))) }
  }
} finally { await b.close() }
