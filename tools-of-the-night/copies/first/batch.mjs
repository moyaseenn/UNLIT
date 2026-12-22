// node .cache/batch.mjs  : stands in line for a browser once, and then does every line of .cache/jobs.txt ("<script> <arguments>"), one after the other. While it waits, lines can still be added.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import pw from 'playwright'
const list = '.cache/jobs.txt', real = pw.chromium.launch.bind(pw.chromium), next = () => { const all = existsSync(list) ? readFileSync(list, 'utf8').split('\n').filter(l => l.trim()) : []; if (!all.length) return null; writeFileSync(list, all.slice(1).join('\n') + '\n'); return all[0].trim() }
const b = await real({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), t0 = Date.now(); let n = 0
pw.chromium.launch = async () => new Proxy(b, { get: (t, k) => (k === 'close' ? async () => { for (const c of t.contexts()) await c.close().catch(() => {}) } : typeof t[k] === 'function' ? t[k].bind(t) : t[k]) })
for (let j; Date.now() - t0 < 8.5 * 60e3 && (j = next());) {
  const [f, ...args] = j.split(' '), from = Date.now(); process.argv = [process.argv[0], resolve(f), ...args]; console.log(`==== ${j}`)
  try { await import(`file://${resolve(f)}?${n++}`) } catch (e) { console.log('STOPPED', String(e.stack || e).slice(0, 500)) }
  for (const c of b.contexts()) await c.close().catch(() => {}); console.log(`---- ${((Date.now() - from) / 1000).toFixed(0)} s`)
}
await b.close(); console.log('all done')
