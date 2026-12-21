// The same pictures of the same people, whoever made them, so they can be compared.
//   node tools/people/sheets.mjs <port> <out folder> [line line2 dark street faces walk walk2 wave talk cheer hero herodark run]
// Every picture is the real game (dev/world.html), at the sizes players see.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
const [port, out, ...only] = process.argv.slice(2)
if (!port || !out) { console.error('node tools/people/sheets.mjs <port> <out folder> [names]'); process.exit(1) }
mkdirSync(out, { recursive: true })
const SIX = ['65-strings', '65-names', '65-variables', '65-first', '65-booleans', '65-conditions']
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
async function page(q, w = 1440, h = 810, dpr = 2) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: dpr })
  p.on('pageerror', e => console.log('page error:', e.message))
  p.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 300)) })
  await p.goto(`http://127.0.0.1:${port}/dev/world.html?at=h0&near=2&hold&q=5&${q}`)
  await p.waitForFunction(() => window.ready, null, { timeout: 120000 })
  return p
}
const step = (p, n) => p.evaluate(n => { for (let i = 0; i < n; i++) world.update(1 / 60, keys) }, n)
const rig = (p, dist, up, aim) => p.evaluate(([dist, up, aim]) => { world.rig = { dist, up, aim } }, [dist, up, aim])
const cast = pose => SIX.map((id, i) => `${id}:${Array.isArray(pose) ? pose[i % pose.length] : pose}`).join(',')
/** hide the lamplighter when only the others matter */
const away = p => p.evaluate(() => { world.kid.group.visible = false })
const want = n => !only.length || only.includes(n)
async function still(name, q, r, frames = 90, hide = false) { if (!want(name)) return; const p = await page(q); if (hide) await away(p); await rig(p, ...r); await step(p, frames); await p.screenshot({ path: `${out}/${name}.png` }); await p.close(); console.log(name) }
/** eight pictures of the same person, a few frames apart, side by side */
async function strip(name, id, pose, gap) {
  if (!want(name)) return
  const p = await page(`lit=all&cast=${id}:${pose}&cs=-0.2&yaw=${pose === 'walk' ? 1.05 : 0.3}`, 300, 400, 2); await away(p); await rig(p, 5.4, 1.25, 1.0); await p.evaluate(() => { world.body.face = 1 }); await step(p, 120)
  const shots = []; for (let i = 0; i < 8; i++) { await step(p, gap); shots.push((await p.screenshot({ type: 'png' })).toString('base64')) }
  await p.setViewportSize({ width: 1200, height: 800 }); await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,300px)">${shots.map(s => `<img width=300 src="data:image/png;base64,${s}">`).join('')}</body>`); await p.screenshot({ path: `${out}/${name}.png` }); await p.close(); console.log(name)
}
const all = ['talk', 'wave', 'work', 'cheer', 'point', 'idle']
await still('line', `lit=all&cast=${cast(all)}&ds=-1&cs=-3.2&gap=1.55`, [7.6, 1.6, 1.25], 90, true)
await still('line2', `lit=all&cast=${cast(['think', 'dance', 'carry', 'cold', 'lean', 'startle'])}&ds=-1&cs=-3.2&gap=1.55`, [7.6, 1.6, 1.25], 90, true)
await still('dark', `cast=${cast(all)}&ds=-1&cs=-3.2&gap=1.55`, [7.6, 1.6, 1.25], 90)
await still('street', `lit=all&cast=${cast(all)}&cs=-4&gap=1.9`, [21, 5.4, 4.5], 90)
if (want('faces')) { const p = await page(`lit=all&cast=${cast(['talk', 'idle', 'cheer', 'think', 'startle', 'wave'])}&cs=0&gap=2.2`, 480, 480, 2); await away(p); const shots = []; for (let i = 0; i < 6; i++) { await p.evaluate(i => { const f = world.folk[world.folk.length - 6 + i]; world.put(world.body.x); f.look = null; const head = f.at.y + f.tall * 0.8, v = { x: f.at.x, y: head, z: f.at.z }, c = Math.hypot(v.x, v.z), k = (c - 2.9) / c; const P = world.now; const pose = { eye: P.eye.clone().set(v.x * k, head + 0.05, v.z * k), look: P.look.clone().set(v.x, head, v.z), fov: 35 }; world.go({ k: 'pose', pose }, 0.001) }, i); await step(p, 40); shots.push((await p.screenshot()).toString('base64')) } await p.setViewportSize({ width: 1440, height: 960 }); await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(3,480px)">${shots.map(s => `<img width=480 src="data:image/png;base64,${s}">`).join('')}</body>`); await p.screenshot({ path: `${out}/faces.png` }); await p.close(); console.log('faces') }
await strip('walk', '65-booleans', 'walk', 7)
await strip('walk2', '65-names', 'walk', 7)
await strip('wave', '65-first', 'wave', 6)
await strip('talk', '65-strings', 'talk', 9)
await strip('cheer', '65-variables', 'cheer', 5)
await still('hero', 'lit=all', [5.2, 1.4, 1.15], 90)
// the lamplighter: standing in the dark, running, jumping, seen from close by
await still('herodark', '', [5.2, 1.4, 1.15], 90)
if (want('run')) {
  const p = await page('lit=all', 300, 400, 2); await rig(p, 6.2, 1.7, 1.25); await step(p, 30); const shots = []
  await p.evaluate(() => { keys.right = true }); await step(p, 50)
  for (let i = 0; i < 8; i++) { await step(p, 4); shots.push((await p.screenshot({ type: 'png' })).toString('base64')) }
  await p.evaluate(() => { keys.jump = true }); await step(p, 2)
  for (let i = 0; i < 8; i++) { await step(p, 6); shots.push((await p.screenshot({ type: 'png' })).toString('base64')) }
  await p.setViewportSize({ width: 1200, height: 1600 }); await p.setContent(`<body style="margin:0;display:grid;grid-template-columns:repeat(4,300px)">${shots.map(s => `<img width=300 src="data:image/png;base64,${s}">`).join('')}</body>`); await p.screenshot({ path: `${out}/run.png` }); await p.close(); console.log('run')
}
await b.close()
