// Paints the head and hands of everybody in town: one sheet each, public/assets/paint/town/<name>.webp.
//   node tools/paint/town.mjs [port] [name ...]     the page dev/parts.html?what=sheets has to be there on that port. Names: 65-first, s201, 65-* for all that begin like this
import { execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright'

const [port = '4174', ...only] = process.argv.slice(2), dir = new URL('../../public/assets/paint/town/', import.meta.url).pathname; mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 400)))
await p.goto(`http://127.0.0.1:${port}/dev/parts.html?what=sheets`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.names, null, { timeout: 60000 })
const names = (await p.evaluate(() => window.names)).filter(n => !only.length || only.some(o => (o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o))), tmp = `${tmpdir()}/town-sheet.png`; let sum = 0
for (const n of names) { writeFileSync(tmp, Buffer.from(await p.evaluate(x => window.sheet(x), n), 'base64')); execFileSync('cwebp', ['-quiet', '-q', '82', '-m', '6', '-sharpness', '0', tmp, '-o', `${dir}${n}.webp`]); sum += statSync(`${dir}${n}.webp`).size }
rmSync(tmp, { force: true }); await b.close(); console.log(`${names.length} sheets, ${(sum / 1000).toFixed(0)} KB`)
