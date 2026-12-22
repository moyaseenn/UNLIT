// Paints everybody in town, two sheets each: head and hands (public/assets/paint/town/<name>.webp) and what they wear (<name>-wear.webp, only those with ONLY=wear), and writes down who has one (src/world/life/town/painted.ts).
//   node tools/paint/town.mjs [port] [name ...]     the page dev/parts.html?what=sheets has to be there on that port. Names: 65-first, s201, 65-* for all that begin like this, new for whoever has none yet
// First everything gets painted (that needs a browser), then the browser goes and the pictures get squeezed. KEEP=<folder>: the pictures stay there as they were painted.
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { promisify } from 'node:util'
import { chromium } from 'playwright'

/** How hard they get squeezed. The bold strokes hide what gets lost, and -af and ten rounds keep the worst spots clean: a fifth smaller than plain 80, and up close nobody sees which is which */
const SQUEEZE = ['-quiet', '-q', '66', '-m', '6', '-sharpness', '0', '-af', '-pass', '10']

const [port = '4174', ...only] = process.argv.slice(2), dir = new URL('../../public/assets/paint/town/', import.meta.url).pathname, keep = process.env.KEEP, raw = keep ?? mkdtempSync(`${tmpdir()}/town-`); mkdirSync(dir, { recursive: true }); mkdirSync(raw, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 400)))
await p.goto(`http://127.0.0.1:${port}/dev/parts.html?what=sheets`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.names, null, { timeout: 60000 })
const names = (await p.evaluate(() => window.names)).filter(n => !only.length || only.some(o => (o === 'new' ? !existsSync(`${dir}${n}.webp`) : o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o))), sheets = names.flatMap(n => [[n, ''], [n, '-wear']]).filter(([, end]) => !process.env.ONLY || (process.env.ONLY === 'wear') === !!end)
for (const [n, end] of sheets) writeFileSync(`${raw}/${n}${end}.png`, Buffer.from(await p.evaluate(([x, w]) => window.sheet(x, w), [n, !!end]), 'base64'))
const list = await p.evaluate(() => window.list); await b.close(); console.log(`${sheets.length} sheets painted`)
const left = [...sheets], run = promisify(execFile); await Promise.all([1, 2, 3].map(async () => { for (let s = left.pop(); s; s = left.pop()) await run('cwebp', [...SQUEEZE, `${raw}/${s.join('')}.png`, '-o', `${dir}${s.join('')}.webp`]) }))
writeFileSync(new URL('../../src/world/life/town/painted.ts', import.meta.url), `// Written by tools/paint/town.mjs, don't change it by hand: everybody who has a painted sheet in public/assets/paint/town. Name, build, head, what they carry, seed, skin\nimport type { OwnerLook } from '../../../content/town'\n\nexport const PAINTED: readonly (readonly [string, OwnerLook['build'], OwnerLook['head'], OwnerLook['extra'] | '', number, string])[] = [\n${list.filter(([n]) => existsSync(`${dir}${n}.webp`)).map(l => `  ${JSON.stringify(l).replaceAll('"', "'").replaceAll(',', ', ')},`).join('\n')}\n]\n`)
if (!keep) rmSync(raw, { recursive: true, force: true }); console.log(`${sheets.length} sheets, ${(sheets.reduce((n, s) => n + statSync(`${dir}${s.join('')}.webp`).size, 0) / 1000).toFixed(0)} KB`)
