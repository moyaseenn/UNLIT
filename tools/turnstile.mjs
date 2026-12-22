// Switches the line for heavy work (tools/turnstile.cjs) on or off: it's one line at the start of four
// installed programs in node_modules, which every helper's copy shares. `npm ci` takes it out too.
//   node tools/turnstile.mjs on | off | show
// quiet <copy> <minutes>: nobody but live/<copy> starts anything heavy for that long (five minutes at most), and it answers as soon as what was running has ended. loud ends it earlier.
//   node tools/turnstile.mjs quiet smooth 3 | loud
import { readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const at = f => new URL(`../node_modules/${f}`, import.meta.url), mark = '/* turnstile */'
const doors = [
  ['playwright-core/index.js', `${mark} require('../../tools/turnstile.cjs').browsers(module.exports)`, 'end'],
  ['typescript/bin/tsc', `${mark} import { createRequire as turn } from 'node:module'; turn(import.meta.url)('../../../tools/turnstile.cjs').wait('heavy'); await import('../lib/tsc.js')`, 'instead', 'import "../lib/tsc.js";'],
  ['vitest/vitest.mjs', `${mark} import { createRequire as turn } from 'node:module'; turn(import.meta.url)('../../tools/turnstile.cjs').wait('heavy'); await import('./dist/cli.js')`, 'instead', "import './dist/cli.js'"],
  ['vite/bin/vite.js', `${mark} if (process.argv.includes('build')) module.createRequire(import.meta.url)('../../../tools/turnstile.cjs').wait('heavy')`, 'after', "import { performance } from 'node:perf_hooks'"],
]
const want = process.argv[2] ?? 'show', quiet = new URL('../.cache/turn/quiet', import.meta.url)
if (want === 'loud') { rmSync(quiet, { force: true }); console.log('everybody may start again'); process.exit() }
if (want === 'quiet') {
  const [who, minutes = 3] = process.argv.slice(3), line = createRequire(import.meta.url)('./turnstile.cjs'), from = Date.now()
  if (!who) throw new Error('quiet for whom? node tools/turnstile.mjs quiet smooth 3')
  writeFileSync(quiet, `${who} ${Date.now() + Math.min(5, Number(minutes)) * 60e3}`)
  while (line.busy() && Date.now() - from < 90e3) await new Promise(r => setTimeout(r, 500))
  writeFileSync(quiet, `${who} ${Date.now() + Math.min(5, Number(minutes)) * 60e3}`)
  console.log(line.busy() ? `still ${line.busy()} at work after 90 seconds, measure again later or say so next to the numbers` : `quiet now, for ${Math.min(5, Number(minutes))} minutes. Say loud when you're done`)
  process.exit()
}
for (const [file, line, how, spot] of doors) {
  const old = readFileSync(at(file), 'utf8'), has = old.includes(mark)
  if (want === 'show') { console.log(`${has ? 'on ' : 'off'} ${file}`); continue }
  if ((want === 'on') === has) continue
  let next
  if (want === 'on') { if (spot && !old.includes(spot)) throw new Error(`${file} looks different now, nothing changed there`); next = how === 'end' ? `${old.trimEnd()}\n${line}\n` : old.replace(spot, how === 'instead' ? line : `${spot}\n${line}`) }
  else next = how === 'instead' ? old.replace(line, spot) : old.replace(`${line}\n`, '')
  writeFileSync(at(file), next); console.log(`${want === 'on' ? 'on ' : 'off'} ${file}`)
}
if (want !== 'off') console.log(createRequire(import.meta.url)('./turnstile.cjs').show())
