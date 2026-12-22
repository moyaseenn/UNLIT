// node .cache/paint.mjs match drop   Paints the players' sheets anew and packs them where the game reads them.
import { chromium } from 'playwright'
import { writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage()
p.on('pageerror', e => console.log('pageerror', e.message))
await p.goto('http://127.0.0.1:4182/dev/life.html?who=match&hold'); await p.waitForFunction(() => window.ready, null, { timeout: 60000 })
for (const who of process.argv.slice(2)) { writeFileSync(`.cache/s/${who}.png`, Buffer.from(await p.evaluate(w => window.sheet(w), who), 'base64')); execFileSync('cwebp', ['-quiet', '-q', '90', '-m', '6', `.cache/s/${who}.png`, '-o', `public/assets/paint/${who}.webp`]) }
await b.close()
