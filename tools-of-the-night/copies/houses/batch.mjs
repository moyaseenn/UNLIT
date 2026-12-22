// Several looks and checks one after the other with one browser and one place in the line.   node .cache/batch.mjs <script> args… -- <script> args… -- …      (env for one job: KEY=value in front of its script)
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
const jobs = []; let now = []; for (const a of process.argv.slice(2)) { if (a === '--') { jobs.push(now); now = [] } else now.push(a) } if (now.length) jobs.push(now)
const real = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }), shut = real.close.bind(real)
const clean = async () => { for (const c of real.contexts()) await c.close().catch(() => {}) }
chromium.launch = async () => new Proxy(real, { get: (t, k) => k === 'close' ? clean : typeof t[k] === 'function' ? t[k].bind(t) : t[k] })
class Done extends Error {}
const env = { ...process.env }; process.exit = c => { throw new Done(String(c ?? 0)) }
for (const [i, job] of jobs.entries()) {
  for (const k of Object.keys(process.env)) if (!(k in env)) delete process.env[k]
  while (/^[A-Z]+=/.test(job[0])) { const [k, ...v] = job.shift().split('='); process.env[k] = v.join('=') }
  const t = Date.now(); console.log(`\n=== ${job.join(' ')}`); process.argv = ['node', resolve(job[0]), ...job.slice(1)]; process.exitCode = 0
  try { await import(pathToFileURL(resolve(job[0])).href + '?run=' + i) } catch (e) { if (!(e instanceof Done)) console.log('!!', e.message?.slice(0, 600)); else if (e.message !== '0') console.log('exit', e.message) }
  await clean(); console.log(`    (${((Date.now() - t) / 1000).toFixed(0)} s)`)
}
await shut(); process.exitCode = 0
