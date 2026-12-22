// node .cache/e/cpu.mjs "<query>" "<levels>" [w h]     work per picture without a graphics chip, in ms of processor time of the drawing process (not wall time: other programs don't disturb it). env W=old,paint,half  N pictures
await new Promise(r => setTimeout(r, 1300))
import { chromium } from 'playwright'
import { execSync } from 'node:child_process'
const [query = 'at=h20&lit=all&near=5', levels = '0', w = 1280, h = 720] = process.argv.slice(2), ways = (process.env.W ?? 'old,paint').split(','), N = +(process.env.N ?? 12)
const mine = `unlit-cpu-${process.pid}`, b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', `--unlit-mark=${mine}`] })
const root = +execSync(`ps -Ao pid,command | grep -- "--unlit-mark=${mine}" | grep -v grep | grep -v "type=" | head -1 | awk '{print $1}'`).toString(), gpu = +execSync(`ps -Ao pid,ppid,command | awk '$2==${root}' | grep "type=gpu-process" | head -1 | awk '{print $1}'`).toString()
const spent = () => { const t = execSync(`ps -o cputime= -p ${gpu}`).toString().trim().split(':').map(Number); return t.reduce((a, x) => a * 60 + x, 0) * 1000 }
for (const q of levels.split(',')) { const line = []; for (const k of ways) {
  const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.log(e.message)); await p.goto(`http://127.0.0.1:4187/dev/world.html?hold&q=${q}&${query}${k === 'old' ? '' : k === 'half' ? '&paint=half' : '&paint'}`); await p.waitForFunction(() => window.ready, null, { timeout: 180000 })
  if (process.env.PRE) await p.evaluate(process.env.PRE); await p.evaluate(() => clock(3)); const run = async f => { const t = spent(); await p.evaluate(f, N); return (spent() - t) / N }
  const all = await run(n => clock(n)), bare = await run(async n => { world.places.forEach(p => p?.parts.forEach(m => { m.visible = false })); const r = await clock(n); world.places.forEach(p => p?.parts.forEach(m => { m.visible = true })); return r.code.length })
  line.push(`${k}: ${all.toFixed(0)} (town ${(all - bare).toFixed(0)}, rest ${bare.toFixed(0)})`); await p.close() }
  console.log(`${w}x${h} level ${q}  `, line.join('   ')) }
await b.close()
