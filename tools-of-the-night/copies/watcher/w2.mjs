import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'
// does the climbing check say "no way" where there is none? Before any light there are no letters to stand on.
const src = readFileSync('tools/watch/houses.mjs', 'utf8'), body = src.slice(src.indexOf('const inPage = calm => {') + 'const inPage = '.length, src.indexOf('// ------------------------------------------------------------------ the book of answers')).trim()
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: 1280, height: 720 } })
await p.addInitScript(`(${body})(true)`)
await p.goto('http://127.0.0.1:4176/?at=65-loops')
for (let i = 0; i < 200 && !(await p.evaluate(() => window.look?.('65-loops').up)); i++) await new Promise(r => setTimeout(r, 200))
await new Promise(r => setTimeout(r, 1500))
console.log('dark house, light 2:', JSON.stringify(await p.evaluate(() => window.reach('65-loops', 1))))
console.log('dark house, light 1:', JSON.stringify(await p.evaluate(() => window.reach('65-loops', 0))))
await b.close()
