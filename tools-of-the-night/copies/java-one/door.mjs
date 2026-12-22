// The real game: node .cache/door.mjs 67-driver out.png  opens the house's door, types a program, runs it, takes pictures
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
const [id, name = 'door'] = process.argv.slice(2)
const code = process.env.CODE
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1366, height: 768 } })
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto(`http://127.0.0.1:4185/?at=${id}`)
await p.waitForFunction(() => window.game?.world?.places?.filter(Boolean).length > 1, null, { timeout: 90000 })
await p.waitForTimeout(2500)
await p.screenshot({ path: `.cache/houses/${name}-0.png` })
await p.keyboard.press('Enter')
for (let i = 1; i < 6; i++) { await p.waitForTimeout(2500); await p.screenshot({ path: `.cache/houses/${name}-${i}.png` }) }
console.log(await p.evaluate(() => JSON.stringify({ busy: window.game.busy, scene: !!window.game.scene, at: location.search })))
await b.close()
