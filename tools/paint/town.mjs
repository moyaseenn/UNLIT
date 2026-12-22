// Paints everybody in town, two sheets each: head and hands (public/assets/paint/town/<name>.webp) and what they wear (<name>-wear.webp, only those with ONLY=wear), and writes down who has one (src/world/life/town/painted.ts).
//   node tools/paint/town.mjs [port] [name ...]     the page dev/parts.html?what=sheets has to be there on that port. Names: 65-first, s201, 65-* for all that begin like this, new for whoever has none yet
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { chromium } from 'playwright'

const [port = '4174', ...only] = process.argv.slice(2), dir = new URL('../../public/assets/paint/town/', import.meta.url).pathname; mkdirSync(dir, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 400)))
await p.goto(`http://127.0.0.1:${port}/dev/parts.html?what=sheets`, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.names, null, { timeout: 60000 })
const names = (await p.evaluate(() => window.names)).filter(n => !only.length || only.some(o => (o === 'new' ? !existsSync(`${dir}${n}.webp`) : o.endsWith('*') ? n.startsWith(o.slice(0, -1)) : n === o))), tmp = `${tmpdir()}/town-sheet.png`; let sum = 0
for (const n of names) for (const [end, wear] of [['', false], ['-wear', true]]) { if (process.env.ONLY && (process.env.ONLY === 'wear') !== wear) continue; const file = `${dir}${n}${end}.webp`; writeFileSync(tmp, Buffer.from(await p.evaluate(([x, w]) => window.sheet(x, w), [n, wear]), 'base64')); execFileSync('cwebp', ['-quiet', '-q', wear ? '78' : '82', '-m', '6', '-sharpness', '0', tmp, '-o', file]); sum += statSync(file).size }
const list = (await p.evaluate(() => window.list)).filter(([n]) => existsSync(`${dir}${n}.webp`))
writeFileSync(new URL('../../src/world/life/town/painted.ts', import.meta.url), `// Written by tools/paint/town.mjs, don't change it by hand: everybody who has a painted sheet in public/assets/paint/town. Name, build, head, what they carry, seed, skin\nimport type { OwnerLook } from '../../../content/town'\n\nexport const PAINTED: readonly (readonly [string, OwnerLook['build'], OwnerLook['head'], OwnerLook['extra'] | '', number, string])[] = [\n${list.map(l => `  ${JSON.stringify(l).replaceAll('"', "'").replaceAll(',', ', ')},`).join('\n')}\n]\n`)
rmSync(tmp, { force: true }); await b.close(); console.log(`${names.length} sheets, ${(sum / 1000).toFixed(0)} KB`)
