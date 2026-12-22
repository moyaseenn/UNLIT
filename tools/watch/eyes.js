/**
 * The watcher's eyes. This runs inside the game's page and only reads.
 * `look()` says where everything is that can move, in this very picture:
 *   things   name -> [x y z, turn as a quaternion, size, place on the screen, metres to pixels]
 *   inside   whose body is in the middle of something solid right now, and what that is
 * What counts as wrong is decided in checks.mjs, not here.
 */
window.eyes = async () => {
  const g = window.game, w = g.world, { MAT } = await import('/src/world/palette.ts')
  const matName = Object.fromEntries(Object.entries(MAT).map(([k, v]) => [v, k]))
  /** the pieces of today's runner, by their place in the tree (src/world/figures.ts). A new runner without these names is called by numbers. */
  const RUNNER = { '0.0': 'back thigh', '0.1.0': 'back shin', '1.0': 'front thigh', '1.1.0': 'front shin', '2.0': 'chest', '2.3.0': 'front arm', '2.4.0': 'back arm', '2.5.0': 'pole', '2.5.1.0.0': 'lantern', '2.5.1.0.1': 'flame', '2.6.0': 'head' }
  /** the bones of a neighbour, in the order of src/world/people.ts; the four mouths are swapped on purpose */
  const BONES = ['', 'hips', 'chest', 'head', 'eyes', 'browL', 'browR', '-', '-', '-', '-', 'armL', 'foreL', 'armR', 'foreR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR', 'skirt', 'hair', 'held', 'friend']
  /** drawn, but nothing one could bump into */
  const AIR = new Set(['smoke', 'smokeB', 'dash', 'ghost', 'ghostPane', 'pool', 'glow', 'shade', 'ember', 'emberIn', 'said'])

  // ---------------------------------------------------------------- where things are
  const turnOf = (a, b, c, d, e, f, g_, h, i) => { // three rows of a turning matrix -> quaternion
    const nx = Math.hypot(a, d, g_) || 1, ny = Math.hypot(b, e, h) || 1, nz = Math.hypot(c, f, i) || 1
    a /= nx; d /= nx; g_ /= nx; b /= ny; e /= ny; h /= ny; c /= nz; f /= nz; i /= nz
    const t = a + e + i; let q
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(h - f) / s, (c - g_) / s, (d - b) / s, s / 4] }
    else if (a > e && a > i) { const s = Math.sqrt(1 + a - e - i) * 2; q = [s / 4, (b + d) / s, (c + g_) / s, (h - f) / s] }
    else if (e > i) { const s = Math.sqrt(1 + e - a - i) * 2; q = [(b + d) / s, s / 4, (f + h) / s, (c - g_) / s] }
    else { const s = Math.sqrt(1 + i - a - e) * 2; q = [(c + g_) / s, (f + h) / s, s / 4, (d - b) / s] }
    return [q, Math.cbrt(nx * ny * nz)]
  }
  let V = null, tan = 1, W = 1, H = 1
  const seen = (x, y, z) => { // place on the screen, and how many pixels one metre has there
    const e = V, cx = e[0] * x + e[4] * y + e[8] * z + e[12], cy = e[1] * x + e[5] * y + e[9] * z + e[13], cz = -(e[2] * x + e[6] * y + e[10] * z + e[14])
    if (cz < 0.5) return [-9999, -9999, 0]
    const k = H / (2 * tan * cz); return [W / 2 + cx * k, H / 2 - cy * k, k]
  }
  const row = (x, y, z, q, s) => { const [a, b, k] = seen(x, y, z); return [x, y, z, ...q, s, a, b, k] }
  const NOTURN = [0, 0, 0, 1]
  const of = o => { const e = o.matrixWorld.elements, [q, s] = turnOf(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]); return row(e[12], e[13], e[14], q, s) }
  const bone = i => { const d = w.bones.data, o = i * 16, [q, s] = turnOf(d[o], d[o + 1], d[o + 2], d[o + 4], d[o + 5], d[o + 6], d[o + 8], d[o + 9], d[o + 10]); return row(d[o + 3], d[o + 7], d[o + 11], q, s) }
  const near = r => r[8] > -90 && r[8] < W + 90 && r[9] > -90 && r[9] < H + 90

  const placeName = i => w.island.lots[i].id
  const names = new Map()
  const nameFolk = () => { for (const p of w.places) if (p) { if (p.owner) names.set(p.owner, `the owner of ${placeName(p.i)}`); p.extras.forEach(([f, e], n) => names.set(f, `${placeName(p.i)} neighbour ${n} (${e.look.build}, ${e.look.head})`)) } }

  function things() {
    const out = {}, cam = w.camera
    V = cam.matrixWorldInverse.elements; tan = Math.tan(cam.fov * Math.PI / 360); W = w.ink.width; H = w.ink.height
    out.camera = (() => { const e = cam.matrixWorld.elements, [q] = turnOf(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]); return [e[12], e[13], e[14], ...q, cam.fov / 35, W / 2, H / 2, 40] })()
    // the runner: the whole, and each stiff piece of the body by its place in the tree
    const kid = w.kid.group; out['the runner'] = of(kid)
    const walk = (o, path) => o.children.forEach((c, i) => { const n = path ? path + '.' + i : '' + i; if (c.isMesh) { if (c.geometry.boundingSphere?.radius < 3) out['the runner/' + (c.name || (RUNNER[n] ?? n))] = of(c) } else walk(c, n) })
    walk(kid, '')
    if (w.kid.light) out['the lantern flame'] = row(w.kid.light.x, w.kid.light.y, w.kid.light.z, NOTURN, 1)
    // neighbours
    nameFolk()
    for (const f of w.folk) if (f.mesh.visible) {
      const n = names.get(f) ?? 'somebody', r = bone(f.base); if (!near(r)) continue
      const has = { friend: /cat|bird/.test(f.who.extra), hair: /bun|braid/.test(f.who.head), held: true, skirt: true }
      out[n] = r; for (let i = 1; i < BONES.length; i++) if (BONES[i] !== '-' && has[BONES[i]] !== false) { const b = bone(f.base + i); if (b[7] > 1e-3) out[`${n}/${BONES[i]}`] = b }
    }
    // gulls, lifts, moving parts
    for (const p of w.places) if (p?.group.visible) {
      p.gulls?.birds.forEach((b, i) => { const n = `${placeName(p.i)} gull ${i}`, r = bone(p.gulls.base + i * 3); if (!near(r)) return; out[n] = r; out[`${n}/wingL`] = bone(p.gulls.base + i * 3 + 1); out[`${n}/wingR`] = bone(p.gulls.base + i * 3 + 2) })
      if (p.lift) out[`${placeName(p.i)} lift`] = of(p.lift.group)
      p.movers.forEach((m, i) => { const r = of(m.group.children[0]); if (near(r)) out[`${placeName(p.i)} moving part ${i}`] = r })
      if (p.letters?.way) { const P = p.letters.mesh.geometry.getAttribute('position').array; for (let i = 0; i + 11 < P.length; i += 12) { const y = (P[i + 1] + P[i + 4] + P[i + 7] + P[i + 10]) / 4; if (y < -100) continue; const r = row((P[i] + P[i + 3] + P[i + 6] + P[i + 9]) / 4, y, (P[i + 2] + P[i + 5] + P[i + 8] + P[i + 11]) / 4, NOTURN, Math.hypot(P[i] - P[i + 6], P[i + 1] - P[i + 7], P[i + 2] - P[i + 8])); if (near(r)) out[`${placeName(p.i)} letter ${i / 12}`] = r } }
    }
    // the little moths, by the middle of their bodies, and the great stream of them
    { const P = w.flock.pos; for (let m = 0; m < w.flock.list.length; m++) { let x = 0, y = 0, z = 0; for (let i = 16; i < 22; i++) { x += P[(m * 22 + i) * 3]; y += P[(m * 22 + i) * 3 + 1]; z += P[(m * 22 + i) * 3 + 2] } out[`lamp moth ${m}`] = row(x / 6, y / 6, z / 6, NOTURN, 1) } }
    w.swarms.forEach((q, k) => { if (q.age < 0) return; const n = q.moths.length, per = q.pos.length / 3 / n; for (let m = 0; m < n; m++) { const o = (m * per + per - 4) * 3, P = q.pos; if (P[o + 1] < -100) continue; const r = row((P[o] + P[o + 6]) / 2, (P[o + 1] + P[o + 7]) / 2, (P[o + 2] + P[o + 8]) / 2, NOTURN, 1); if (near(r)) out[`stream ${k} moth ${m}`] = r } })
    { const m = w.sky.moon.children[0]; if (m) { const e = m.matrixWorld.elements, d = [-e[8], -e[9], -e[10]], c = cam.matrixWorld.elements; out['the moon'] = [d[0], d[1], d[2], ...NOTURN, Math.hypot(e[0], e[1], e[2]), ...seen(c[12] + d[0] * 420 / Math.hypot(...d), c[13] + d[1] * 420 / Math.hypot(...d), c[14] + d[2] * 420 / Math.hypot(...d))] } }
    return out
  }

  /** Everything drawn right now that wasn't there a picture ago, or is gone: [name, on the screen x y, how big in pixels]. */
  let shown = null
  function popped() {
    const now = new Map(), out = []
    const visit = (o, name) => { if (!o.visible) return; if (o.isMesh && o.geometry.boundingSphere && !o.userData.s) now.set(o.uuid, [o, name || o.parent?.name || 'something']); for (const c of o.children) visit(c, name) }
    for (const o of w.scene.children) if (o !== w.town && o !== w.sky.group && o !== w.sea && !w.folk.some(f => f.mesh === o)) visit(o, o === w.kid.group ? 'the runner' : w.sparks.includes(o) ? 'a spark' : o === w.crumbs.mesh ? '' : 'something new in the street')
    for (const f of w.folk) if (f.mesh.visible) now.set(f.mesh.uuid, [f, names.get(f) ?? 'somebody'])
    if (shown) for (const [a, b, way] of [[now, shown, 'is there all at once'], [shown, now, 'is gone all at once']]) for (const [id, [o, name]] of a) if (!b.has(id) && name) {
      const c = o.at ? { x: o.at.x, y: o.at.y + 0.7, z: o.at.z, r: 0.7 } : (() => { const s = o.geometry.boundingSphere, v = s.center.clone().applyMatrix4(o.matrixWorld); return { x: v.x, y: v.y, z: v.z, r: s.radius - 0.5 } })()
      const [x, y, k] = seen(c.x, c.y, c.z); if (x > -40 && x < W + 40 && y > -40 && y < H + 40) out.push([name, way, x, y, 2 * c.r * k])
    }
    shown = now; return out
  }

  // ---------------------------------------------------------------- what is solid
  /** The triangles of one building, with a box round each, so that asking is cheap. */
  const solids = new Map()
  function solid(mesh, name) {
    const key = mesh.geometry.uuid; let s = solids.get(key); if (s) return s
    const P = mesh.geometry.getAttribute('position').array, I = mesh.geometry.index.array, A = mesh.geometry.getAttribute('aA').array, B = mesh.geometry.getAttribute('aB').array, keep = []
    for (let f = 0; f < I.length; f += 3) { const v = I[f]; if (AIR.has(matName[A[v * 4]]) || (B[v * 4 + 2] > 0 && B[v * 4 + 2] < 3)) continue; keep.push(f) }
    const box = new Float32Array(keep.length * 6), idx = new Uint32Array(keep.length * 3)
    keep.forEach((f, n) => { for (let d = 0; d < 3; d++) { const a = P[I[f] * 3 + d], b = P[I[f + 1] * 3 + d], c = P[I[f + 2] * 3 + d]; box[n * 6 + d] = Math.min(a, b, c); box[n * 6 + 3 + d] = Math.max(a, b, c) } idx[n * 3] = I[f]; idx[n * 3 + 1] = I[f + 1]; idx[n * 3 + 2] = I[f + 2] })
    solids.set(key, (s = { P, A, B, box, idx, n: keep.length, name })); return s
  }
  /** Nearest point of a triangle to a point (Ericson, Real-Time Collision Detection, 5.1.5), as a distance. */
  function far(px, py, pz, P, a, b, c) {
    const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az
    const wx = px - ax, wy = py - ay, wz = pz - az, d1 = ux * wx + uy * wy + uz * wz, d2 = vx * wx + vy * wy + vz * wz
    const to = (s, t) => Math.hypot(wx - ux * s - vx * t, wy - uy * s - vy * t, wz - uz * s - vz * t)
    if (d1 <= 0 && d2 <= 0) return to(0, 0)
    const uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz
    const d3 = d1 - uu, d4 = d2 - uv; if (d3 >= 0 && d4 <= d3) return to(1, 0)
    const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return to(d1 / (d1 - d3), 0)
    const d5 = d1 - uv, d6 = d2 - vv; if (d6 >= 0 && d5 <= d6) return to(0, 1)
    const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return to(0, d2 / (d2 - d6))
    const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const t = (d4 - d3) / (d4 - d3 + d5 - d6); return to(1 - t, t) }
    const k = 1 / (va + vb + vc); return to(vb * k, vc * k)
  }
  /** Balls stacked up like a body: is one of them stuck in something? The deepest place wins. */
  function stuck(balls, dy, meshes) {
    let best = null
    for (const { s, off } of meshes) for (let n = 0; n < s.n; n++) {
      const b = s.box, o = n * 6
      for (const [x, y0, z, r] of balls) {
        const y = y0 + dy - off
        if (x + r < b[o] || x - r > b[o + 3] || y + r < b[o + 1] || y - r > b[o + 4] || z + r < b[o + 2] || z - r > b[o + 5]) continue
        const d = far(x, y, z, s.P, s.idx[n * 3], s.idx[n * 3 + 1], s.idx[n * 3 + 2])
        if (d < r && (!best || r - d > best.deep)) best = { deep: r - d, what: matName[s.A[s.idx[n * 3] * 4]], cloth: s.B[s.idx[n * 3] * 4 + 1] > 40, where: s.name, at: [x, y0 + dy, z] }
      }
    }
    return best
  }
  const around = i => { const out = []; for (let k = Math.max(0, i - 1); k <= Math.min(w.places.length - 1, i + 1); k++) { const p = w.places[k]; if (!p) continue; for (const m of p.parts) if (m.renderOrder < 3) out.push({ s: solid(m, placeName(k)), off: 0 }) } return out }
  /** The planks of a lift go up and down, so they are asked about where they are now. */
  const lifts = i => { const p = w.places[i]?.lift && w.places[i]; if (!p) return null; const l = p.lift.ledge; return { x0: l.x0, x1: l.x1, y: l.y } }

  function inside(all) {
    const out = [], b = w.body, strip = w.island.strip, i = strip.lotAt(b.x).i, k = w.kid.group.position
    const put = (who, hit) => { if (hit) { const [x, y, m] = seen(...hit.at); out.push({ who, what: hit.what, where: hit.where, cloth: hit.cloth, deep: +hit.deep.toFixed(3), x, y, k: m, at: hit.at.map(v => +v.toFixed(2)) }) } }
    // the runner, from the knees to the forehead
    put('the runner', stuck([0.34, 0.5, 0.66, 0.82, 1.0, 1.12].map(h => [k.x, k.y + h, k.z, 0.115]), 0, around(i)))
    const L = lifts(i); if (L && b.x > L.x0 && b.x < L.x1 && L.y - 0.2 > b.y + 0.2 && L.y - 0.24 < b.y + 1.2) put('the runner', { deep: 0.1, what: 'the platform', where: placeName(i) + ' lift', at: [k.x, L.y, k.z] })
    const folk = [...names].filter(([f]) => f.mesh.visible && all[names.get(f)])
    for (const [f, n] of folk) {
      const p = f.at, far_ = Math.hypot(p.x - k.x, p.z - k.z)
      if (far_ < 0.3 && k.y < p.y + f.tall * 0.95 && k.y + 1.2 > p.y + 0.1) put('the runner', { deep: 0.3 - far_, what: n, where: 'the street', at: [p.x, p.y + 0.7, p.z] })
      if (f.pace || f.watched !== f.pose) { const r = f.shape.hip * 0.62, t = f.shape.leg + f.shape.torso; f.watched = f.pose; f.stuck = stuck([0.35, 0.55, 0.75, 0.95].map(u => [p.x, p.y + t * u, p.z, r]), 0, around(f.zone)) }
      if (f.stuck) put(n, f.stuck)
      for (const [f2, n2] of folk) if (n2 > n) { const d = Math.hypot(p.x - f2.at.x, p.z - f2.at.z); if (d < 0.26 && Math.abs(p.y - f2.at.y) < 0.8) put(n, { deep: 0.26 - d, what: n2, where: 'the street', at: [p.x, p.y + 0.7, p.z] }) }
    }
    for (const p of w.places) if (p?.group.visible && p.gulls) p.gulls.birds.forEach((q, n) => {
      const name = `${placeName(p.i)} gull ${n}`; if (!all[name] || q.state === 'sit') return
      put(name, stuck([[q.at.x, q.at.y + 0.16, q.at.z, 0.085]], 0, around(strip.lotAt(w.lot(p.i).s + (q.at.x - w.lot(p.i).x) * w.lot(p.i).tx + (q.at.z - w.lot(p.i).z) * w.lot(p.i).tz).i)))
    })
    return out
  }

  return {
    look() {
      const t = things(), b = w.body
      return { t: g.clock, things: t, popped: popped(), inside: inside(t), feet: { on: b.on?.id ?? null, air: !b.on && !b.rope && !b.line, vx: b.vx, vy: b.vy, x: b.x, y: b.y }, did: w.motions.map(m => m.k + (m.ledge ? ' ' + m.ledge.id : '')), scene: g.scene, busy: g.busy, shot: w.shot.k, level: w.island.lots.map((_, i) => w.level(i)).join('') }
    },
  }
}
