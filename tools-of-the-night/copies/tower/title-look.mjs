// node .cache/title-look.mjs <out prefix> <w> <h> '<js that gets {game,w,at,across,shot,wait}>' [query]   one page, fresh save, stops at the title
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
const [out, W = '1366', H = '768', job = '', query = ''] = process.argv.slice(2), code = job.endsWith('.js') ? readFileSync(job, 'utf8') : job
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: +(process.env.DPR ?? 1) }); p.setDefaultTimeout(240000)
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(m.type(), m.text().slice(0, 900)) }); p.on('pageerror', e => console.log('pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
  await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
  await p.exposeFunction('shot', async (name, clip) => { await p.screenshot({ path: `${out}-${name}.png`, ...(clip ? { clip } : {}), timeout: 240000 }) }); await p.exposeFunction('key', k => p.keyboard.press(k)); await p.exposeFunction('move', (x, y) => p.mouse.move(x, y)); await p.exposeFunction('say', s => console.log(s))
  const t0 = Date.now(); await p.goto('http://127.0.0.1:4183/' + query, { timeout: 240000 }); await p.waitForFunction(() => window.ready && (!location.search.includes('film') || window.tick), null, { timeout: 240000 }); console.log('ready after', Math.round((Date.now() - t0) / 1000), 's')
  const r = await p.evaluate(`(async () => { const game = window.game, w = game.world, { at, yawAt } = await import('/src/world/strip.ts'), { across } = await import('/src/game/cold-open.ts'), wait = ms => new Promise(r => setTimeout(r, ms)); ${code} })()`); if (r !== undefined) console.log(typeof r === 'string' ? r : JSON.stringify(r))
} finally { await b.close() }
