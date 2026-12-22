// Switches the line for heavy work (tools/turnstile.cjs) on or off: it's one line at the start of four
// installed programs in node_modules, which every helper's copy shares. `npm ci` takes it out too.
//   node tools/turnstile.mjs on | off | show
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
const at = f => new URL(`../node_modules/${f}`, import.meta.url), mark = '/* turnstile */'
const doors = [
  ['playwright-core/index.js', `${mark} require('../../tools/turnstile.cjs').browsers(module.exports)`, 'end'],
  ['typescript/bin/tsc', `${mark} import { createRequire as turn } from 'node:module'; turn(import.meta.url)('../../../tools/turnstile.cjs').wait('heavy'); await import('../lib/tsc.js')`, 'instead', 'import "../lib/tsc.js";'],
  ['vitest/vitest.mjs', `${mark} import { createRequire as turn } from 'node:module'; turn(import.meta.url)('../../tools/turnstile.cjs').wait('heavy'); await import('./dist/cli.js')`, 'instead', "import './dist/cli.js'"],
  ['vite/bin/vite.js', `${mark} if (process.argv.includes('build')) module.createRequire(import.meta.url)('../../../tools/turnstile.cjs').wait('heavy')`, 'after', "import { performance } from 'node:perf_hooks'"],
]
const want = process.argv[2] ?? 'show'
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
