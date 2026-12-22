// My own eyes for houses, in the painted look, on my own server.
//   node .cache/look.mjs <out folder> <id,id,...> <what ...>     what: dark lit half whole wholedark near small street n1..n5 door top
//   PORT=4175 DPR=1 W=1366 H=768
import { chromium } from 'playwright'
import { existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs'
const [out, ids, ...what] = process.argv.slice(2), port = process.env.PORT ?? 4175, W = Number(process.env.W ?? 1366), H = Number(process.env.H ?? 768), dpr = Number(process.env.DPR ?? 1), island = process.env.ISLAND ?? 'saltwick', near = process.env.NEAR ?? 2, tag = process.env.TAG ? '-' + process.env.TAG : ''
mkdirSync(out, { recursive: true })
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: dpr })
p.setDefaultTimeout(300000); p.setDefaultNavigationTimeout(300000)
// new pictures in public/ are read straight from the disk, the server only knows the ones from its start
await p.route('**/assets/**', (r, q) => { const f = new URL(q.url()).pathname, at = process.cwd() + '/public' + f; return existsSync(at) ? r.fulfill({ path: at }) : r.continue() })
p.on('pageerror', e => console.log('page error:', e.message, (e.stack ?? '').split('\n').slice(1, 5).join(' | ')))
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('console:', m.text().slice(0, 400)) })
// more looks for the same turn at the browser, written down while this one was waiting in line: .cache/more.txt, one house a line: <id> <what> <what> …
const list = ids.split(',').map(id => [id, what])
if (existsSync('.cache/more.txt')) { for (const l of readFileSync('.cache/more.txt', 'utf8').split('\n')) { const [id, ...w] = l.trim().split(/\s+/); if (id) list.push([id, w]) } renameSync('.cache/more.txt', '.cache/more.done.txt'); process.env.STATS = '1' }
for (const [id, what] of list) {
  await p.goto(`http://127.0.0.1:${port}/dev/world.html?paint&island=${island}&at=${id}&near=${near}&hold&q=5`)
  const ok = await p.waitForFunction(() => window.ready, null, { timeout: 180000 }).then(() => true, () => false); if (!ok) { console.log(id, 'never ready'); continue }
  await p.evaluate(async () => { try { await world.paint?.own.want('tower', await (await fetch('/assets/paint/tower.webp')).blob()) } catch (e) { console.warn('no sheet for the tower: ' + e) } })
  if (process.env.STATS) console.log(id, JSON.stringify(await p.evaluate(() => stats())))
  for (const w of what) {
    await p.evaluate(([w, id]) => {
      const i = /^h\d+$/.test(id) ? world.island.lots.map((l, i) => [l, i]).filter(([l]) => l.kind === 'house')[Number(id.slice(1))][1] : world.island.lots.findIndex(l => l.id === id), l = world.lot(i), n = world.island.lots.length
      const level = /^n\d/.test(w) ? Number(w[1]) : /dark/.test(w) ? 0 : w === 'half' ? 2 : 5
      for (let j = 0; j < n; j++) if (world.places[j]) world.light(j, j === i ? level : /dark|^n\d|half/.test(w) ? (j < i ? 5 : 0) : 5, false)
      world.rig = { dist: 21, up: 5.4, aim: 4.5 }; world.ink.shared.uFar.value = 44
      const c = world.camera
      const step = k => { for (let q = 0; q < k; q++) world.update(1 / 60, keys) }
      if (/whole/.test(w)) { world.ink.shared.uFar.value = 200; world.put(l.s + 6); const a = Math.atan2(l.tz, l.tx), nx = -l.tz * -1, V = c.position.constructor, f = world.out(l, 0, 8.1, 0), e = world.out(l, 0, 6.5, 40); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 27 } }, 0.001) }
      else if (/^top/.test(w)) { world.put(l.s + 6); const V = c.position.constructor, f = world.out(l, 0, 11.5, 0), e = world.out(l, 0, 12, 19); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 35 } }, 0.001) }
      else if (/^stand/.test(w)) { const [sx, sy, sd] = w.split(':').slice(1).map(Number), m = l.flip < 0 ? -1 : 1; world.put(l.s + sx * m, l.y + sy + 0.5); step(80); const V = c.position.constructor, f = world.out(l, sx, sy + 0.4, 0), e = world.out(l, sx + 1.2, sy + 1.2, sd || 9); window.stood = [world.body.x - l.s, world.body.y - l.y, world.body.on]; world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 35 } }, 0.001) }
      else if (/^near/.test(w)) { world.put(l.s - 1); const V = c.position.constructor, x = (w.split(':').slice(1).map(Number)); const cx = x[0] ?? 2.5, cy = x[1] ?? 2.4, d = x[2] ?? 7.5; const f = world.out(l, cx, cy, 0), e = world.out(l, cx, cy + 0.5, d); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 35 } }, 0.001) }
      else if (/^street/.test(w)) { world.ink.shared.uFar.value = 200; world.put(l.s); const V = c.position.constructor, d = Number(w.split(':')[1] ?? 46), f = world.out(l, 0, 6, 0), e = world.out(l, 0, 7, d); world.go({ k: 'pose', pose: { eye: new V(...e), look: new V(...f), fov: 35 } }, 0.001) }
      else { world.put(l.s - 1.2); world.go({ k: 'walk' }, 0.001) }
      step(50)
    }, [w, id])
    const f = `${out}/${id}-${w.replace(/[:.]/g, '_')}${tag}.png`; await p.screenshot({ path: f }); console.log(f)
  }
  if (process.env.STATS) console.log(id, JSON.stringify(await p.evaluate(() => stats())))
}
await p.close(); await b.close()
// and more scripts in the same turn: .cache/then.txt, one a line, KEY=value in front
if (existsSync('.cache/then.txt')) { const lines = readFileSync('.cache/then.txt', 'utf8').split('\n').filter(l => l.trim()); renameSync('.cache/then.txt', '.cache/then.done.txt'); let n = 0; for (const l of lines) { const a = l.trim().split(/\s+/); while (/^[A-Z]+=/.test(a[0])) { const [k, v] = a.shift().split('='); process.env[k] = v } console.log('=== then', l); process.argv = ['node', a[0], ...a.slice(1)]; try { await import('file://' + process.cwd() + '/' + a[0] + '?then=' + Date.now() + n++) } catch (e) { console.log('!!', e.message) } } }
