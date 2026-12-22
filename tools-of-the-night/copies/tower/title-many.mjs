// node .cache/title-many.mjs <out prefix> <jobs.js>   many looks in one browser. jobs.js: default export [{ name, w, h, dpr, query, js, again? }]; js gets game, w, wait, shot, key, down, up, move, click, step, until
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const [out, file, only] = process.argv.slice(2), jobs = (await import(pathToFileURL(resolve(file)).href)).default.filter(j => !only || only.split(',').includes(j.name))
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
try {
  for (const j of jobs) {
    const c = await b.newContext({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: j.dpr ?? 1 }), p = await c.newPage(); p.setDefaultTimeout(240000)
    p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(j.name, m.type(), m.text().slice(0, 500)) }); p.on('pageerror', e => console.log(j.name, 'pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
    await p.route('**/assets/paint/*', r => r.fulfill({ path: 'public/assets/paint/' + new URL(r.request().url()).pathname.split('/').pop() }))
    await p.exposeFunction('shot', async (name, clip) => { await p.screenshot({ path: `${out}-${j.name}-${name}.png`, ...(clip ? { clip } : {}), timeout: 240000 }) }); await p.exposeFunction('key', k => p.keyboard.press(k)); await p.exposeFunction('down', k => p.keyboard.down(k)); await p.exposeFunction('up', k => p.keyboard.up(k)); await p.exposeFunction('move', (x, y) => p.mouse.move(x, y)); await p.exposeFunction('click', (x, y) => p.mouse.click(x, y)); await p.exposeFunction('say', s => console.log(j.name, s))
    const t0 = Date.now()
    for (const [i, js] of [j.js, ...(j.again ?? [])].entries()) {
      try {
        await p.goto('http://127.0.0.1:4183/' + (j.query ?? '?film'), { timeout: 240000 }); await p.waitForFunction(() => window.ready && (!location.search.includes('film') || window.tick), null, { timeout: 240000 })
        const r = await p.evaluate(`(async () => { const game = window.game, w = game.world, { at, yawAt } = await import('/src/world/strip.ts'), wait = ms => new Promise(r => setTimeout(r, ms)), step = async (n, each) => { for (let i = 0; i < n; i++) { window.tick(1 / 30); if (each) await each(i); if (i % 6 === 5) await wait(0) } }, until = async (f, max = 30000) => { const t = performance.now(); while (!f()) { if (performance.now() - t > max) return false; await wait(50) } return true }; ${js} })()`); console.log(j.name, i, Math.round((Date.now() - t0) / 1000) + ' s', r === undefined ? '' : typeof r === 'string' ? r : JSON.stringify(r))
      } catch (e) { console.log(j.name, i, 'broke:', String(e).slice(0, 600)) }
    }
    await c.close()
  }
} finally { await b.close() }
