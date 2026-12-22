// node .cache/e/street.mjs <out folder> <w> <h> <dpr> name=query name=query ...     (pictures of the real street, dev/world.html, several with one browser)
await new Promise(r => setTimeout(r, 1300)) // the bench server looks for changed files every 0.4 s
import { chromium } from 'playwright'
const [out, w, h, dpr, ...jobs] = process.argv.slice(2)
const args = process.env.SOFT ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist']
const b = await chromium.launch({ args })
for (const j of jobs) {
  const i = j.indexOf('='), name = j.slice(0, i), query = j.slice(i + 1), p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: +dpr })
  p.on('console', m => { if (['error', 'warning'].includes(m.type())) console.log(name, m.type(), m.text().slice(0, 1500)) }); p.on('pageerror', e => console.log(name, 'pageerror', e.message, (e.stack ?? '').split('\n').slice(1, 6).join(' | ')))
  await p.goto(`http://127.0.0.1:4187/dev/world.html?hold&${query}`); const ok = await p.waitForFunction(() => window.ready, null, { timeout: 60000 }).then(() => true, e => { console.log(name, 'not ready', e.message.split('\n')[0]); return false })
  if (ok) { await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r()))); await p.screenshot({ path: `${out}/${name}.png` }); console.log(name, JSON.stringify(await p.evaluate(() => stats()))) } await p.close()
}
await b.close()
