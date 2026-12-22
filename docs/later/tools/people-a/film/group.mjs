// Everybody together in front of the lit Radio Tower, like a group photo.   node group.mjs     It keeps the page open and takes a new picture (group/N.png) whenever group/layout.js changes. A file group/stop ends it. env URL
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs'
const dir = '/Users/yaseenmo/Developer/unlit-try/shots/people-a/group', base = process.env.URL || 'http://127.0.0.1:4176/', t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0) + ' s'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), page = await b.newPage({ viewport: { width: 1480, height: 740 }, deviceScaleFactor: 2 })
page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto(`${base}?film&go&full&at=65-strings`, { waitUntil: 'commit', timeout: 420000 }); await page.waitForFunction(() => window.tick, null, { timeout: 420000 }); console.log('open after', at())
await page.addStyleTag({ content: 'vite-error-overlay,.talk,.bubble,.hint,.name,.cap,.say,.key,.keys,#ui,.ui{display:none!important}' })
let last = 0, n = 0
while (!existsSync(dir + '/stop') && Date.now() - t0 < 1500000) {
  const f = dir + '/layout.js', m = existsSync(f) ? statSync(f).mtimeMs : 0
  if (m !== last) { last = m; try { const told = await page.evaluate(readFileSync(f, 'utf8')); await page.waitForTimeout(300); for (const shot of told?.shots ?? [0]) { await page.evaluate(k => { for (let i = 0; i < k; i++) tick(1 / 30) }, shot); await page.screenshot({ path: `${dir}/${++n}.png` }); console.log('picture', n, JSON.stringify(told?.say ?? ''), at()) } } catch (e) { console.log('NOT', String(e.message).slice(0, 500)) } }
  await page.waitForTimeout(250)
}
await b.close(); console.log('done', at())
