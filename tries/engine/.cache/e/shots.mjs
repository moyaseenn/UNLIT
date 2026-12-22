// node .cache/e/shots.mjs <out folder> <w> <h> <dpr> name=query name=query ...     (several pictures with one browser)
await new Promise(r => setTimeout(r, 1300)) // the bench server looks for changed files every 0.4 s
import { chromium } from 'playwright'
const [out, w, h, dpr, ...jobs] = process.argv.slice(2)
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const j of jobs) {
  const i = j.indexOf('='), name = j.slice(0, i), query = j.slice(i + 1), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(name, m.type(), m.text().slice(0, 1500)) }); p.on('pageerror', e => console.log(name, 'pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 4).join(' | ')))
  await p.goto(`http://127.0.0.1:4187/dev/paint.html?hold&${query}`); await p.waitForFunction(() => window.ready, null, { timeout: 20000 }).catch(e => { console.log('not ready', e.message); process.exit(1) })
  await p.screenshot({ path: `${out}/${name}.png` }); console.log(name, JSON.stringify(await p.evaluate(() => info()))); await p.close()
}
await b.close()
