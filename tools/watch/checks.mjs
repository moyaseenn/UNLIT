/**
 * What counts as weird. Every check gets the notes the eyes took, one per
 * picture (eyes.js), and answers with findings:
 *   { n: number of the picture, who, what: one sentence, much: how bad (1 = just over the limit), x, y, size: where on the screen }
 * Each one was tried on a mistake we know about before it was believed: try.mjs.
 *
 * The limits are what a real thing can't do in a sixtieth of a second. Falling
 * from a roof is 0.3 m a picture and fine, because the pictures before and after
 * are just as fast. A jump is fast for one picture only.
 */
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const len = v => Math.hypot(v[0], v[1], v[2])
const turnBetween = (a, b) => (2 * Math.acos(Math.min(1, Math.abs(a[3] * b[3] + a[4] * b[4] + a[5] * b[5] + a[6] * b[6]))) * 180) / Math.PI
/** v seen by somebody who is turned like q */
const back = (q, v) => { const [x, y, z, w] = [-q[3], -q[4], -q[5], q[6]], t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]] }

/** metres and degrees a thing may move in one picture beyond what it did just before and after; and how many times more than that is a jump */
const LIMITS = [
  [/^camera$/, { move: 0.3, turn: 0.8, size: 0.02, times: 4 }],
  [/^the moon$/, { move: 0.02, turn: 9, size: 0.02, times: 4 }],
  [/^the runner$/, { move: 0.14, turn: 25, size: 0.1, times: 2.2 }],
  [/^the lantern flame$/, { move: 0.3, turn: 999, size: 9, times: 3 }],
  [/moth/, { move: 0.35, turn: 999, size: 9, times: 3 }],
  [/letter/, { move: 0.4, turn: 999, size: 0.3, times: 3 }],
  [/lift$/, { move: 0.04, turn: 2, size: 0.02, times: 4 }],
  [/gull \d+$/, { move: 0.12, turn: 30, size: 0.1, times: 3 }],
  [/wing[LR]$/, { move: 0.1, turn: 45, size: 0.2, times: 2.5 }],
  [/eyes$|brow[LR]$/, { move: 0.05, turn: 30, size: 0.5, times: 4 }],
  [/\//, { move: 0.09, turn: 24, size: 0.15, times: 3 }], // an arm, a leg, a head
  [/./, { move: 0.06, turn: 20, size: 0.1, times: 4 }], // a neighbour, a moving part
]
const limitOf = name => LIMITS.find(([r]) => r.test(name))[1]
/** Things that may do it, with the reason. */
const ALLOWED = [[/^a spark/, 'a spark really is there all at once']]

/** Something is somewhere else in the next picture. Looks at four pictures: two before, the jump, one after. */
export function jumps(looks) {
  const out = []
  for (let n = 2; n + 1 < looks.length; n++) {
    const [a, b, c, d] = [looks[n - 2].things, looks[n - 1].things, looks[n].things, looks[n + 1].things]
    const cut = 'camera' in b && len(sub(c.camera, b.camera)) > 3
    for (const name of Object.keys(c)) {
      const B = b[name], C = c[name]; if (!B || !C) continue
      const A = a[name] ?? B, D = d[name] ?? C, L = limitOf(name), root = name.includes('/') ? name.split('/')[0] : null
      let steps, turns
      if (root && a[root] && b[root] && c[root] && d[root]) { // a part of a body: how it moves on the body, not through the town
        const on = (t, P) => back(t[root], sub(P, t[root])), pa = on(a, A), pb = on(b, B), pc = on(c, C), pd = on(d, D)
        steps = [len(sub(pb, pa)), len(sub(pc, pb)), len(sub(pd, pc))]
        const own = (t, u, P, Q) => Math.max(0, turnBetween(P, Q) - turnBetween(t[root], u[root])); turns = [own(a, b, A, B), own(b, c, B, C), own(c, d, C, D)]
      } else { steps = [len(sub(B, A)), len(sub(C, B)), len(sub(D, C))]; turns = [turnBetween(A, B), turnBetween(B, C), turnBetween(C, D)] }
      const sizes = [B[7] / A[7], C[7] / B[7], D[7] / C[7]].map(r => Math.abs(Math.log(r || 1)))
      const over = (v, lim) => { const calm = Math.max(v[0], v[2]); return v[1] > lim && v[1] > L.times * calm ? (v[1] - calm) / lim : 0 }
      const m = over(steps, L.move), t = over(turns, L.turn), s = over(sizes, L.size), much = Math.max(m, t, s)
      if (!much || (cut && name !== 'camera')) continue
      const what = m >= t && m >= s ? `is ${steps[1].toFixed(2)} m further on in one picture (before that ${steps[0].toFixed(2)}, after it ${steps[2].toFixed(2)})`
        : t >= s ? `turns ${turns[1].toFixed(0)} degrees in one picture (before that ${turns[0].toFixed(0)}, after it ${turns[2].toFixed(0)})` : `is ${(Math.exp(sizes[1]) * 100 - 100).toFixed(0)} percent bigger or smaller in one picture`
      out.push({ check: 'jump', n, who: name, what, much, x: C[8], y: C[9], size: Math.max(60, 1.4 * C[10]), pixels: Math.hypot(C[8] - B[8], C[9] - B[9]) })
    }
  }
  return gather(out)
}
/** Arms and legs that snap in the same picture are one finding. If the whole body jumped, that says it all. */
function gather(list) {
  const by = new Map()
  for (const f of list) { const k = `${f.n} ${f.who.split('/')[0]}`; by.set(k, [...(by.get(k) ?? []), f]) }
  return [...by.values()].map(fs => {
    const whole = fs.find(f => !f.who.includes('/')); if (whole) return whole
    fs.sort((a, b) => b.much - a.much); const f = fs[0], who = f.who.split('/')[0], parts = fs.map(q => q.who.split('/')[1])
    return { ...f, who, what: `${parts.length} ${parts.length > 1 ? 'parts of the body snap' : 'part of the body snaps'} (${parts.slice(0, 6).join(', ')}): ${parts[0]} ${f.what}` }
  })
}

/** Something wasn't there a picture ago, or is gone, without coming or going. */
export function pops(looks, least = 14) {
  const out = []
  looks.forEach((l, n) => { for (const [who, what, x, y, size] of l.popped) if (size > least && n > 1 && !ALLOWED.some(([r]) => r.test(who))) out.push({ check: 'pop', n, who, what: `${what} (${Math.round(size)} dots tall)`, much: size / 30, x, y, size: Math.max(80, size * 1.3) }) })
  return out
}

/** A body in the middle of something solid. One finding for as long as it lasts. */
export function through(looks) {
  const open = new Map(), out = []
  looks.forEach((l, n) => {
    for (const h of l.inside) {
      const key = `${h.who}|${h.what}|${h.where}`, was = open.get(key)
      if (was && n - was.last < 8) { was.last = n; if (h.deep > was.deep) Object.assign(was, { deep: h.deep, n, x: h.x, y: h.y }) } else {
        const f = { check: 'through', n, first: n, last: n, who: h.who, deep: h.deep, x: h.x, y: h.y, size: 1.7 * h.k, hit: h }; open.set(key, f); out.push(f) }
    }
  })
  for (const f of out) { const s = ((f.last - f.first + 1) / 60).toFixed(2); f.what = `is ${(f.deep * 100).toFixed(0)} cm deep in ${f.hit.what}${f.hit.cloth ? ' (cloth)' : ''} of ${f.hit.where}, for ${s} s`; f.much = f.deep / 0.03 }
  return out
}

/** In the air for a third of a second or more, and no part of the body does anything on its own. */
export function stiffHops(looks, who = 'the runner') {
  const out = []; let from = -1
  looks.forEach((l, n) => {
    if (l.feet.air) { if (from < 0) from = n; return }
    if (from >= 0 && n - from > 20) {
      let most = 0, name = ''
      for (let k = from + 3; k < n; k++) for (const p of Object.keys(looks[k].things)) if (p.startsWith(who + '/') && looks[k - 1].things[p]) { const t = Math.max(0, turnBetween(looks[k].things[p], looks[k - 1].things[p]) - turnBetween(looks[k].things[who], looks[k - 1].things[who])); if (t > most) { most = t; name = p } }
      const still = Object.keys(looks[from + 3].things).filter(p => p.startsWith(who + '/')).filter(p => { let sum = 0; for (let k = from + 4; k < n; k++) { const q = looks[k].things[p], o = looks[k - 1].things[p]; if (q && o) sum += len(sub(back(looks[k].things[who], sub(q, looks[k].things[who])), back(looks[k - 1].things[who], sub(o, looks[k - 1].things[who])))) } return sum < 0.02 })
      const all = Object.keys(looks[from + 3].things).filter(p => p.startsWith(who + '/')).length
      if (still.length > all * 0.5) { const c = looks[Math.round((from + n) / 2)].things[who]; out.push({ check: 'stiff', n: Math.round((from + n) / 2), who, what: `is in the air for ${((n - from) / 60).toFixed(2)} s and ${still.length} of ${all} parts of the body don't move at all`, much: 1.5, x: c[8], y: c[9], size: 1.9 * c[10] }) }
    }
    from = -1
  })
  return out
}

export const all = looks => [...jumps(looks), ...pops(looks), ...through(looks), ...stiffHops(looks)].sort((a, b) => a.n - b.n)
