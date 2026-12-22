// Is every number in everybody's body a number, everywhere on an island? One that isn't takes her lantern along, and
// with it all the light in town: The Bead Stringer was pitch black like that (Dec 22), because it stands 19 m up the hill.
// Puts her in front of every house twice, once as if the game began there and once straight from the quay, and reads.
//   node tools/watch/numbers.mjs [--at 65-strings,66-cost] [--url http://127.0.0.1:4176]     one address for each island
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
const T = dirname(fileURLToPath(import.meta.url)) + '/', arg = (name, or) => { const i = process.argv.indexOf('--' + name); return i < 0 ? or : process.argv[i + 1] }
const url = arg('url', 'http://127.0.0.1:4176'), b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
let broken = 0
for (const id of arg('at', '65-strings').split(',')) {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }); await p.addInitScript({ path: T + 'clock.js' })
  await p.goto(`${url}/?film&at=${id}`, { timeout: 180000 }); await p.waitForFunction(() => window.tick && window.game && !window.game.scene, null, { timeout: 180000 })
  const said = await p.evaluate(async () => {
    const w = game.world, out = [], homes = w.island.lots.map((l, i) => ({ l, i })).filter(q => q.l.kind === 'house'), low = homes.map(q => w.lot(q.i)).sort((a, b) => a.y - b.y)[0]
    const bad = o => { const all = [], seen = new Set(), read = (o, name, deep) => { if (!o || typeof o !== 'object' || deep > 4 || seen.has(o)) return; seen.add(o); for (const q of Object.keys(o)) { let v; try { v = o[q] } catch { continue } if (typeof v === 'number') { if (!Number.isFinite(v)) all.push(name + q) } else if (ArrayBuffer.isView(v)) { if (Array.prototype.some.call(v, n => !Number.isFinite(n))) all.push(name + q) } else if (v && !v.isObject3D && !v.isMaterial && !v.isBufferGeometry && !['w', 'world', 'ink'].includes(q)) read(v, name + q + '.', deep + 1) } }; read(o, '', 0); return all }
    film.start(); w.every = 1
    let stop = false // (what broke once stays broken, so the first house is the one to look at)
    for (const { l, i } of homes) for (const how of stop ? [] : ['the game begins here', 'from the quay']) {
      const at = w.lot(i), go = q => { w.put(q.s + 3.45 * l.flip, q.y); film.tick(4) }
      if (how === 'from the quay') go(low); else { w.put(at.s + 3.45 * l.flip, at.y); w.wear(w.kid.who === 'match' ? 'drop' : 'match') } // (somebody else is a new body, as at the very start. So both girls get their turn)
      go(at); const mine = bad(w.kid), lamp = bad(w.ink.shared.uLantern.value), who = w.places[i]?.owner?.self, theirs = who ? bad([who.mouth, who.middle]) : []
      if (mine.length + lamp.length + theirs.length) { out.push(`${l.id}, ${how}: my body ${mine.length} (${mine.slice(0, 4).join(', ')}), my light ${lamp.length}, whoever lives there ${theirs.length}`); stop = true; break }
    }
    return { n: homes.length, out, high: Math.max(...homes.map(q => w.lot(q.i).y)) }
  })
  console.log(`${id}: ${said.n} houses up to ${said.high.toFixed(1)} m, ${said.out.length ? 'BROKEN\n' + said.out.slice(0, 6).join('\n') : 'every number is a number'}`); broken += said.out.length; await p.close()
}
await b.close(); process.exit(broken ? 1 : 0)
