// finds edges of the clothes that are much longer than they should be, at rest and in a pose: node edges.mjs s208
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const names = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 400)))
await p.goto('http://127.0.0.1:4174/dev/person.html?none', { waitUntil: 'domcontentloaded', timeout: 90000 })
console.log(await p.evaluate(async names => {
  const { CAST } = await import('/dev/cast.ts'), { featuresOf, OWN } = await import('/src/world/life/town/looks.ts'), { wearOf, OWN_WEAR } = await import('/src/world/life/town/wear.ts'), { clothes } = await import('/src/world/life/town/clothes.ts'), { Flesh } = await import('/src/world/life/flesh.ts'), { Person } = await import('/src/world/life/person/person.ts'); let out = ''
  for (const name of names) {
    const c = CAST.find(x => x.name === name), looks = { ...featuresOf(c.look, c.seed), ...OWN[name] }, wear = { ...wearOf(c.look, c.seed, looks, c.colours), ...OWN_WEAR[name] }, who = new Person(wear.build, c.seed), f = new Flesh(); who.wide = clothes(f, wear, who.frame); const g = f.geometry(), P = g.attributes.position.array, I = g.index.array, on = g.attributes.aBones?.array, hold = g.attributes.aHold?.array, hang = g.attributes.aHang.array
    const at = [0, 0, 0]; for (let i = 0; i < 40; i++) who.move(1 / 30, { at, yaw: 0, hands: [{ at: [0.3, 1.0, 0.4] }, { at: [0.3, 1.0, -0.4] }] })
    const pos = i => { let x = 0, y = 0, z = 0; for (let k = 0; k < 2; k++) { const w = hold[i * 4 + k]; if (!w) continue; const m = who.bones[on[i * 4 + k]]; x += w * (m[0] * P[i * 3] + m[1] * P[i * 3 + 1] + m[2] * P[i * 3 + 2] + m[3]); y += w * (m[4] * P[i * 3] + m[5] * P[i * 3 + 1] + m[6] * P[i * 3 + 2] + m[7]); z += w * (m[8] * P[i * 3] + m[9] * P[i * 3 + 1] + m[10] * P[i * 3 + 2] + m[11]) } return [x, y, z] }
    const rest = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), worst = []
    for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const u = I[i + a], v = I[i + b], r = d(rest(u), rest(v)), q = d(pos(u), pos(v)); if (r > 0.085 || q > r * 1.6 + 0.02) worst.push([(Math.max(r, q)).toFixed(3), r.toFixed(3), 'thing', hang[u * 4 + 1], 'bones', on[u * 4], on[u * 4 + 1], hold[u * 4 + 1].toFixed(2), rest(u).map(x => x.toFixed(3)).join(','), '->', on[v * 4], on[v * 4 + 1], hold[v * 4 + 1].toFixed(2), rest(v).map(x => x.toFixed(3)).join(',')].join(' ')) }
    out += `${name} tris ${I.length / 3} points ${P.length / 3} bad ${worst.length}\n` + worst.sort().reverse().slice(0, 10).join('\n') + '\n'
  }
  return out
}, names)); await b.close()
