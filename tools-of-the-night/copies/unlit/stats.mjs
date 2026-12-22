import { chromium } from 'playwright'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu'] })
const p = await b.newPage({ viewport: { width: 1440, height: 810 } })
for (const u of ['?shot=dark', '?shot=play&litall', '?shot=sea']) {
  await p.goto('http://127.0.0.1:4171/' + u); await p.waitForFunction('window.__ready', null, { timeout: 30000 }); await p.waitForTimeout(2500)
  console.log(u, JSON.stringify(await p.evaluate('({...__stats(), level: __game.ink.level})')))
}
await b.close()
