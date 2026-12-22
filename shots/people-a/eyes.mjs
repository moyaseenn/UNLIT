// Who has something in front of their eyes: a brim, a fringe, a brow? For everybody painted, looked at from a little above, straight and from both sides.   node eyes.mjs [up to how many degrees from above, 20]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const most = +(process.argv[2] || 20), b = await chromium.launch(), page = await b.newPage(); page.on('pageerror', e => console.log('ERR', e.message.slice(0, 300)))
await page.goto('http://127.0.0.1:4174/dev/index.html', { waitUntil: 'commit' }).catch(() => 0)
const r = await page.evaluate(async most => {
  const { head, skullOf, HIGH } = await import('/src/world/life/town/head.ts'), { Flesh } = await import('/src/world/life/flesh.ts'), { featuresOf, OWN } = await import('/src/world/life/town/looks.ts'), { PAINTED } = await import('/src/world/life/town/painted.ts'), out = {}
  for (const p of PAINTED) {
    const q = { ...featuresOf({ build: p[1], head: p[2], ...(p[3] && { extra: p[3] }) }, p[4]), ...OWN[p[0]] }, f = new Flesh(); head(f, q, 0); const g = f.geometry(), P = g.attributes.position.array, H = g.attributes.aHang.array, I = g.index.array, skull = skullOf(q), bad = []
    const on = (z, y) => { let lo = 0, best = 1e9; for (let k = -40; k <= 40; k++) { const phi = k / 40 * 1.2, s = skull(phi, y / (HIGH * q.high)); const d = Math.abs(s[2] - z); if (d < best) { best = d; lo = s } } return lo }
    for (const side of [-1, 1]) for (const [part, y, dz] of [['pupil', 0.01, 0], ['white above', 0.034, 0], ['corner', 0.012, 0.022]]) {
      const o = on(side * (q.apart + dz), y)
      for (const az of [-35, 0, 35]) for (const el of [0, 10, 20, 26, 32].filter(e => e <= most)) {
        const a = az / 57.3, e = el / 57.3, d = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)]; let hit = null
        for (let i = 0; i < I.length; i += 3) { const [A, B, C] = [I[i], I[i + 1], I[i + 2]], thing = H[A * 4 + 1]; if (Math.floor(thing) === 1 || Math.floor(thing) === 5) continue
          const ax = P[A * 3], ay = P[A * 3 + 1], az_ = P[A * 3 + 2], e1 = [P[B * 3] - ax, P[B * 3 + 1] - ay, P[B * 3 + 2] - az_], e2 = [P[C * 3] - ax, P[C * 3 + 1] - ay, P[C * 3 + 2] - az_], h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(det) < 1e-12) continue
          const s = [o[0] - ax, o[1] - ay, o[2] - az_], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det; if (u < 0 || u > 1) continue; const qv = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = (d[0] * qv[0] + d[1] * qv[1] + d[2] * qv[2]) / det; if (v < 0 || u + v > 1) continue
          const t = (e2[0] * qv[0] + e2[1] * qv[1] + e2[2] * qv[2]) / det; if (t > 0.004 && t < 0.4) { hit = thing; break } }
        if (hit !== null && Math.abs(az) < 1 + 34 + (part === 'corner' ? -10 : 0)) bad.push([part, el, az, hit])
      }
    }
    if (bad.length) { const least = Math.min(...bad.filter(b => b[0] === 'pupil').map(b => b[1]), 99), white = Math.min(...bad.map(b => b[1])); (out[q.top + (q.glasses ? '' : '')] ??= []).push(`${p[0]} ${least < 99 ? 'pupil from ' + least : 'white from ' + white} (thing ${[...new Set(bad.map(b => b[3]))].join(',')})`) }
  }
  return { out, all: PAINTED.length }
}, most)
console.log(r.all, 'people'); for (const k in r.out) console.log(k + ':', r.out[k].length, r.out[k].slice(0, 6).join(' | ')); await b.close()
