import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { befores, jobs } from './lite.mjs'
let bad = 0, all = 0
const only = process.env.ONLY ? new RegExp(process.env.ONLY) : null
for (const file of process.argv.slice(2)) {
  befores.length = jobs.length = 0; const t = performance.now(); let wrong = 0, n = 0
  try { await import(pathToFileURL(resolve(file)).href); for (const f of befores) await f() } catch (e) { console.log(`!! ${file} did not start: ${String(e?.stack ?? e).slice(0, 600)}`); bad++; continue }
  for (const [name, f] of [...jobs]) { if (only && !only.test(name)) continue; n++; try { await f() } catch (e) { wrong++; console.log(`  x ${name.slice(0, 160)}\n      ${String(e.message ?? e).slice(0, 900)}`) } }
  bad += wrong; all += n; console.log(`${wrong ? 'RED ' : 'green'} ${file.split('/').pop()}: ${n - wrong} of ${n}, ${((performance.now() - t) / 1000).toFixed(1)} s`)
}
console.log(`${bad ? 'RED' : 'green'}: ${all - bad} of ${all}`); process.exit(bad ? 1 : 0)
