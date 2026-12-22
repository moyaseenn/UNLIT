import { chromium } from 'playwright'; import { execSync } from 'node:child_process'
for (const q of ['?at=65-loops&go&full', '?at=65-loops&go']) { const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1366, height: 768 } })
  await p.goto('http://127.0.0.1:4191/' + q); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }); await p.waitForTimeout(3000)
  const cpu = () => execSync("ps -Ao pid,ppid,time,command | grep chrome-headless-shell | grep -v grep").toString().split('\n').filter(l => l.includes(b.process?.()?.pid ?? 'zz')).length
  const f0 = await p.evaluate(() => window.game.frames), t = Date.now(); await p.waitForTimeout(5000); console.log(q, 'every', await p.evaluate(() => window.game.world.every), 'steps a second', ((await p.evaluate(() => window.game.frames)) - f0) / ((Date.now() - t) / 1000)); await b.close() }
