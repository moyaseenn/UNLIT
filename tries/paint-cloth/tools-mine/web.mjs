// Looks at a page of the web and keeps a picture of the screen, to study the real thing. Only for looking, nothing of it goes into the game.
//   node tools-mine/web.mjs <outdir> name=url[@scroll] ...      or  name=url[@#selector]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [out, ...list] = process.argv.slice(2); mkdirSync(out, { recursive: true })
const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1500, height: 1100 }, deviceScaleFactor: 1 })
await Promise.all(list.map(async a => {
  const i = a.indexOf('='), name = a.slice(0, i), [url, where] = a.slice(i + 1).split('@@'), p = await c.newPage()
  try { await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 }); await p.waitForTimeout(3500); if (where?.startsWith('#') || where?.startsWith('.') || where?.startsWith('img')) await p.locator(where).first().scrollIntoViewIfNeeded().catch(() => {}); else if (where) await p.evaluate(y => scrollTo(0, y), +where); await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${name}.png` }); console.log(name, await p.title()) } catch (e) { console.log(name, 'failed', String(e).slice(0, 160)) }
}))
await b.close()
