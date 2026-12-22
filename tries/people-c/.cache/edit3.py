def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/world/people.ts',[("(this.act.lead ? -1 : 1); nod = -0.42; sure = 0.6","(this.act.lead ? -1 : 1); nod = -0.8; sure = 0.6")])
sub('src/world/folk/act.ts',[
 ("    else if (k === 'cane') {","""    else if (k === 'cord') { const q = this.on(H - 1.35, s ? 0.95 : 11.05, 0.085); this.put(w, s, { palmAt: q.p.add(v(g * 0.03, 0.010 * Math.sin(t * 0.9), 0)), dir: v(-g * 0.85, 0.10, 0.45), palm: v(-g * 0.15, 0.80, -0.55), pole: v(g, -0.7, -0.4), curl: 0.72, first: 0.55, thumb: 0.45 }) }
    else if (k === 'watch') { // lies open on the palm, close enough to read
      const q = this.on(H - 0.95, s ? 1.15 : 10.85, 0.135); this.put(w, s, { palmAt: q.p.add(v(0, 0.012 * Math.sin(t * 0.8), 0)), dir: v(-g * 0.72, 0.18, 0.66), palm: v(0, 0.86, -0.50), pole: v(g, -0.8, -0.35), curl: 0.30, first: 0.22, thumb: 0.05 })
    }
    else if (k === 'paddle') { // a sign on a stick, held up beside the head and turned now and then
      const S = this.S(s), up = v(g * 0.16, 0.98, 0.10).normalize(), turn = Math.PI * smooth(0.0, 0.5, t % 6) - Math.PI * smooth(3.0, 3.5, t % 6), dir = v(-g * 0.45, 0, 0.89), pn = v(-g * 0.89, 0, -0.45); dir.applyAxisAngle(up, 0.12 * Math.sin(turn))
      this.put(w, s, { palmAt: v(g * Math.max(f.wide + 0.02, Math.abs(S.x) + 0.62 * f.A), S.y - 0.10 + 0.006 * Math.sin(t * 1.7), S.z + 0.50 * f.A), dir, palm: pn, pole: v(g, -0.75, -0.3), curl: 0.82, first: 0.76, thumb: 0.8 })
    }
    else if (k === 'cane') {"""),
])
sub('src/world/folk/props.ts',[
 ("/** A cat that sits beside its person","""/** A signal on a stick, green on one side and red on the other: the hand that holds it can turn it over. */
export function paddle(m: Maker, s: Side): Grip & { flip: Carry } {
  const g = new Grip(m, s), n = m.fine.seg + 4, L = g.L, disc = m.free(), top = g.v(2.1), side = g.v(0, 0.80, -0.60).sub(g.o).normalize(), flat = side.clone().cross(g.v(1).sub(g.o)).normalize(), R = 0.80 * L
  m.rig.rest[disc]!.copy(top)
  const wood = m.thing('wood'), rim = m.thing('bone'), go = m.thing('jade'), stop = m.thing('red'), up = g.v(1).sub(g.o).normalize()
  m.skin.on(disc, p => { dip(p, wood); p.tube([g.p(-0.62), g.p(-0.55), g.p(1.2), g.p(1.4)], t => [0.06, 0.085, 0.075, 0.07][Math.round(t * 3)]! * L, 6) })
  const c = new Cage(), at = (a: number, r: number, h: number): number => { const v = top.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r).addScaledVector(flat, h); return c.v(v.x, v.y, v.z, [disc, 1]) }
  const ring = (r: number, h: number): number[] => Array.from({ length: n }, (_, i) => at((i / n) * TAU, r, h)), T = 0.10 * L
  const a = ring(R * 0.80, T), b = ring(R, T), d = ring(R, -T), e = ring(R * 0.80, -T)
  c.loft([a, b, d, e], { look: rim, flip: true }); c.cap(a, go, { from: 11 }); c.cap(e, stop, { from: 11, flip: true }); for (const q of [a, b, d, e]) c.crease(q)
  c.into(m.skin, 0)
  const turn = new Quaternion(); let now = 0
  return Object.assign(g, { flip: ((r, dt, T) => { const to = T % 6 < 3 ? 0 : Math.PI; now += (to - now) * Math.min(1, dt * 9); g.ride(r, dt, T); r.hangOn(disc, g.bone, turn.setFromAxisAngle(up, now)) }) as Carry })
}
/** A pocket watch, open on the palm: lid, rim, face and two hands that have somewhere to be. */
export function pocketWatch(m: Maker, s: Side): Grip {
  const g = new Grip(m, s), n = m.fine.seg + 2, gold = m.thing('mustard'), face = m.thing('snow'), ink = m.thing('navy'), R = 0.40, y = 0.10, z = 0.12
  const disc = (r: number, h0: number, h1: number, look: Look): void => g.draw(p => { dip(p, look); p.tube([g.p(0, y, z + h0), g.p(0, y, z + h0 + 0.001), g.p(0, y, z + h1), g.p(0, y, z + h1 + 0.001)], t => [0.2, 1, 1, 0.2][Math.round(t * 3)]! * r * g.L, n) })
  disc(R, -0.06, 0.09, gold); disc(R * 0.82, 0.09, 0.115, face)
  g.draw(p => {
    dip(p, ink); p.tube([g.p(0, y, z + 0.135), g.p(R * 0.50, y + R * 0.12, z + 0.135)], 0.030 * g.L, 4); p.tube([g.p(0, y, z + 0.135), g.p(-R * 0.18, y + R * 0.34, z + 0.135)], 0.034 * g.L, 4)
    // the lid stands open behind it, the crown sticks out in front
    dip(p, gold); const q = 0.42; p.tube([g.p(0, y + R + 0.02, z + 0.06 + q), g.p(0, y + R + 0.03, z + 0.06 + q), g.p(0, y + R + 0.09, z + 0.06 + q), g.p(0, y + R + 0.10, z + 0.06 + q)], t => [0.2, 0.92, 0.92, 0.2][Math.round(t * 3)]! * R * g.L, n)
    p.tube([g.p(-R, y, z + 0.02), g.p(-R - 0.10, y, z + 0.02), g.p(-R - 0.17, y, z + 0.02)], t => [0.05, 0.075, 0.03][Math.round(t * 2)]! * g.L, 6)
  })
  return g
}
/** A cord or a chain between two places, hanging as far as it is long. `span` moves its bones every moment. */
export function cord(m: Maker, from: Vector3, to: Vector3, long: number, thick: number, look: Look, on: number): (r: Rig, a: Vector3, b: Vector3) => void {
  const n = 5, bones = Array.from({ length: n }, () => m.free()), N = m.fine.seg > 8 ? 16 : 8, sag = (a: Vector3, b: Vector3, t: number, out: Vector3): Vector3 => { const slack = Math.sqrt(Math.max(0.0004, long * long - a.distanceToSquared(b))) * 0.5, d = 4 * t * (1 - t); out.lerpVectors(a, b, t); out.y -= slack * d; out.z += 0.12 * slack * d; return out }
  bones.forEach((b, i) => sag(from, to, i / (n - 1), m.rig.rest[b]!))
  band(m, Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * (n - 1), k = Math.min(n - 2, Math.floor(t)), f = t - k, p = m.rig.rest[bones[k]!]!.clone().lerp(m.rig.rest[bones[k + 1]!]!, f); return { p: [p.x, p.y, p.z] as P3, w: thick, d: thick, wt: [bones[k]!, 1 - f, bones[k + 1]!, f] } }), look, { cols: 4, level: 0 })
  return (r, a, b) => bones.forEach((k, i) => { sag(a, b, i / (n - 1), r.p[k]!); r.q[k]!.copy(r.q[on]!) })
}

/** A cat that sits beside its person"""),
])
# ---------------- Nura
sub('src/world/folk/stars/nura.ts',[
 ("brow: [0.41, 0.56, 0.20, 0.034, 0.05]","brow: [0.41, 0.58, 0.215, 0.050, 0.05]"),
 ("nose: { long: 0.46, wide: 0.20, tip: 0.185, drop: 0.07, up: 0, bridge: 0.16, y: -0.02 }, look: skin, face })","nose: { long: 0.46, wide: 0.20, tip: 0.185, drop: 0.07, up: 0, bridge: 0.16, y: -0.02 }, look: skin, face, size: 1.05 })"),
 ("habit: ['back', 'mic'], busy: [false, true], full: [null, [0.78, 0.62, 0.75]], mood: 'kind',","habit: ['cord', 'mic'], busy: [false, true], full: [null, [0.78, 0.62, 0.75]], mood: 'kind', scene: [['kind', 'you', 3.4], ['think', 1, 1.8], ['oh', 'up', 1.6], ['smile', 'you', 3.0], ['busy', 0, 1.8]],"),
])
s=open('src/world/folk/stars/nura.ts').read()
a=s.index("  const cord = [0, 1, 2, 3, 4].map"); b=s.index("  const features: Features")
s=s[:a]+'''  // the cord runs from the microphone through her other hand and into her pocket
  const plug = T.sheet.at(3.05, 1.55, 0.05).p.clone(), tail = V(...along(-0.5)), n = 9, cord = Array.from({ length: n }, () => m.free())
  cord.forEach((b, i) => m.rig.rest[b]!.lerpVectors(tail, plug, i / (n - 1)))
  { const N = fine.seg > 10 ? 44 : 16, pts = Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * (n - 1), k = Math.min(n - 2, Math.floor(t)), f = t - k, p = m.rig.rest[cord[k]!]!.clone().lerp(m.rig.rest[cord[k + 1]!]!, f), r = i % 2 ? 0.0115 : 0.0065; return { p: [p.x, p.y, p.z] as P3, w: r, d: r, wt: [cord[k]!, 1 - f, cord[k + 1]!, f] } }); band(m, pts, m.thing('navy'), { cols: 4, level: 0 }) }
  const palm = V(0, 0, 0).copy(m.rig.rest[arm(0, HAND)]!).addScaledVector(m.rig.fingerDir(0), 0.44 * hl).addScaledVector(m.rig.palmDir(0), 0.20 * hl), a = V(0, 0, 0), b = V(0, 0, 0), mid = V(0, 0, 0), h = V(0, 0, 0)
  let held = 1
  /** a rope between two places, sagging as far as it is long */
  const rope = (r: Rig, from: number, to: number, p: Vector3, q: Vector3, long: number): void => { const slack = Math.sqrt(Math.max(0.0004, long * long - p.distanceToSquared(q))) * 0.5; for (let i = from; i <= to; i++) { const t = (i - from) / (to - from), d = 4 * t * (1 - t), k = cord[i]!; r.p[k]!.lerpVectors(p, q, t); r.p[k]!.y -= slack * d; r.p[k]!.z += 0.08 * slack * d; r.q[k]!.copy(r.q[HIPS]!) } }
'''+s[b:]
a=s.index("    carry: (r) => {"); b=s.index("  }\n}",a)
s=s[:a]+'''    carry: (r, dt, _t, pose) => {
      r.hangOn(prop, arm(s, HAND)); r.place(prop, tail, a); r.place(HIPS, plug, b)
      // she lets go of it when the hand has something better to do
      held += ((pose === 'idle' || pose === 'talk' || pose === 'sit' || pose === 'think' ? 1 : 0) - held) * Math.min(1, dt * 6)
      r.place(arm(0, HAND), palm, h); mid.lerpVectors(a, b, 0.5); mid.y -= 0.10; mid.z += 0.05; mid.lerp(h, held)
      rope(r, 0, 4, a, mid, lerp(0.02, 0.34, held)); rope(r, 4, 8, mid, b, lerp(0.02, 0.36, held))
    },
'''+s[b:]
s=s.replace("import { arm, BELLY, CHEST, FOOT, HAND, HIPS, leg, NECK, type Joints, type Side } from '../rig'","import type { Vector3 } from 'three'\nimport { arm, BELLY, CHEST, FOOT, HAND, HIPS, leg, NECK, type Joints, type Rig, type Side } from '../rig'")
s=s.replace("    const n = fine.seg; dip(p, m.ink('plum')); p.tube([along(-0.5)","    const n = fine.seg; dip(p, m.thing('plum')); p.tube([along(-0.5)").replace("dip(p, m.ink('mustard')); p.tube([along(0.40)","dip(p, m.thing('mustard')); p.tube([along(0.40)").replace("const g = m.ink('silver', PAT.plain)","const g = m.thing('silver')").replace("dip(p, m.ink('navy')); for (const t of [0.64","dip(p, m.thing('navy')); for (const t of [0.64")
open('src/world/folk/stars/nura.ts','w').write(s)
# ---------------- Dov
sub('src/world/folk/stars/dov.ts',[
 ("look: skin, face, ear: 0.9 })","look: skin, face, ear: 0.9, size: 1.15 })"),
 ("eye: [0.27, 0.10, 0.155, 0.150]","eye: [0.275, 0.09, 0.170, 0.165]"),
 ("brow: [0.285, 0.41, 0.20, 0.036, 0.05]","brow: [0.285, 0.43, 0.215, 0.062, 0.05]"),
 ("openBook(m, 0, m.ink('teal'), m.ink('bone'), 1.2), st = stamp(m, 1, m.ink('wood'), gold, m.ink('coral'))","openBook(m, 0, m.thing('teal'), m.thing('bone'), 1.2), st = stamp(m, 1, m.thing('wood'), m.thing('mustard'), m.thing('coral'))"),
 ("mood: 'doubt', wide: 0.17,","mood: 'doubt', scene: [['stern', 0, 3.4], ['doubt', 'you', 2.8], ['stern', 0, 1.6], ['smirk', 1, 2.0], ['doubt', 'you', 2.2]], wide: 0.19,"),
 ("const front = placket(m, T, 0.5, 4.75, 0.1, m.again(coat), { c: 1.05, thick: 0.009, n: 6 }); void front","placket(m, T, 0.5, 4.75, 0.1, m.again(coat), { c: 1.05, thick: 0.009, n: 6 })"),
 ("  void V; void Cage\n",""),
 ("import { Cage } from '../cage'\n",""),
 ("import { SIDES, TAU, V, type Model }","import { SIDES, TAU, type Model }"),
])
# ---------------- Tomasz
sub('src/world/folk/stars/tomasz.ts',[
 ("look: skin, face, ear: 1.0 })","look: skin, face, ear: 1.0, size: 1.10 })"),
 ("brow: [0.33, 0.46, 0.21, 0.070, 0.08]","brow: [0.335, 0.47, 0.215, 0.080, 0.08]"),
 ("habit: ['belly', 'whistle'], busy: [false, true], full: [null, [0.80, 0.55, 0.85]], mood: 'kind', wide: 0.24,","habit: ['watch', 'whistle'], busy: [true, true], full: [[0.30, 0.22, 0.05], [0.80, 0.55, 0.85]], mood: 'kind', scene: [['busy', 0, 2.4], ['oh', 'off', 1.4], ['kind', 'you', 2.6], ['proud', 'you', 2.4]], wide: 0.26,"),
])
s=open('src/world/folk/stars/tomasz.ts').read()
a=s.index("  // ---- a whistle in one hand"); b=s.index("  const features: Features")
s=s[:a]+'''  // ---- a whistle in one hand, on a cord round his neck, and the time in the other, on a chain
  const g = new Grip(m, 1), n = fine.seg, brass = m.thing('silver')
  g.draw(p => { dip(p, brass); p.tube([g.p(0.34, 0.10), g.p(0.46, 0.06), g.p(0.72, 0.0), g.p(0.92, -0.04), g.p(1.02, -0.06)], t => [0.13, 0.17, 0.13, 0.11, 0.115][Math.round(t * 4)]! * g.L, n); p.tube([g.p(0.52, -0.20), g.p(0.52, 0.30)], 0.215 * g.L, n); dip(p, m.thing('navy')); p.tube([g.p(0.74, 0.02, 0.09), g.p(0.80, 0.01, 0.10)], 0.055 * g.L, 5) })
  const watch = pocketWatch(m, 0)
  const neck = T.sheet.at(7.2, 0.9, 0.02).p.clone(), ring = V(...g.p(0.34, 0.10)), hole = front.at(2.35, 1.5, 0.02).p.clone(), crown0 = V(...watch.p(-0.55, 0.10, 0.14))
  const string = cord(m, neck, ring, 0.52, 0.0085, m.ink('coral'), CHEST), chain = cord(m, hole, crown0, 0.40, 0.0085, m.thing('mustard'), HIPS)
  const chains: ChainSpec[] = [], a = V(0, 0, 0), b = V(0, 0, 0)
'''+s[b:]
a=s.index("    carry: (r, dt, t) =>"); b=s.index("  }\n}",a)
s=s[:a]+'''    carry: (r, dt, t) => { g.ride(r, dt, t); watch.ride(r, dt, t); string(r, r.place(CHEST, neck, a), r.place(g.bone, ring, b)); chain(r, r.place(HIPS, hole, a), r.place(watch.bone, crown0, b)) },
'''+s[b:]
s=s.replace("interface Vector3Like { x: number; y: number; z: number }\n","").replace("import { Grip } from '../props'","import { cord, Grip, pocketWatch } from '../props'").replace("import { band, buttons, dip } from '../wear'","import { buttons, dip } from '../wear'").replace("[[1.15, 1.5], [2.35, 1.5], [3.45, 1.5], [4.5, 1.5]]","[[2.35, 1.5], [3.45, 1.5], [4.5, 1.5], [5.5, 1.5]]")
s=s.replace("if (pose !== 'walk') { w.lean -= 0.05; w.nod += 0.03 } for (const f of w.feet) f.yaw *= 1.9; void t }","if (pose !== 'walk') { w.lean -= 0.05; w.nod += 0.03 } for (const f of w.feet) f.yaw *= 1.9 }").replace("live: (w, t, pose) => { if (pose !== 'walk') { w.lean -= 0.05","live: (w, _t, pose) => { if (pose !== 'walk') { w.lean -= 0.05")
open('src/world/folk/stars/tomasz.ts','w').write(s)
# ---------------- Marisol
sub('src/world/folk/stars/marisol.ts',[
 ("look: skin, face, ear: 1.05 })","look: skin, face, ear: 1.05, size: 1.10 })"),
 ("brow: [0.365, 0.45, 0.225, 0.060, 0.045]","brow: [0.365, 0.455, 0.23, 0.070, 0.045]"),
 ("spanner(m, 1, m.ink('steel'))","spanner(m, 1, m.thing('steel'))"),
 ("mood: 'kind', wide: 0.21,","mood: 'kind', scene: [['busy', 0, 4.4], ['unsure', 'up', 1.7], ['oh', 'you', 1.0], ['grin', 'you', 2.0]], wide: 0.23,"),
 ("if (pose === 'idle') { const u = (t * 0.62 + 0.3) % 5; if (u > 4.2) { w.tilt += 0.10; w.nod -= 0.10 } else { w.nod += 0.10; w.look -= 0.12 } } if (pose !== 'walk')","if (pose === 'idle' && t % 9.1 > 4.4 && t % 9.1 < 6.1) w.tilt += 0.12; if (pose !== 'walk')"),
 (", pouch = patchedPouch(m, V(0.300, 0.665, 0.115), V(0.90, 0, 0.45), 0.080, 0.185, 0.036, leather, brass); void pouch","; pouch(m, V(0.300, 0.665, 0.115), V(0.90, 0, 0.45), 0.080, 0.185, 0.036, leather, brass)"),
 ("patchedPouch","pouch"),
 ("; void folds",""),
 ("  void bump\n",""),
 ("import { cuff, folds, hand,","import { cuff, hand,"),
 ("import { bump, stroke, type Ring }","import { stroke, type Ring }"),
])
sub('src/world/folk/cloth.ts',[("export function patchedPouch","export function pouch")])
# ---------------- Bo
sub('src/world/folk/stars/bo.ts',[
 ("look: skin, face, ear: 0.95 })","look: skin, face, ear: 0.95, size: 1.10 })"),
 ("brow: [0.36, 0.42, 0.18, 0.045, 0.06]","brow: [0.36, 0.43, 0.20, 0.062, 0.06]"),
 ("sweet(m, 1, m.ink('coral'), m.ink('cream'))","sweet(m, 1, m.thing('coral'), m.thing('cream'))"),
 ("mood: 'smile', wide: 0.21,","mood: 'smile', scene: [['smile', 'you', 2.9], ['kind', 1, 1.1], ['doubt', 1, 1.6], ['smirk', 'you', 1.9]], wide: 0.23,"),
 ("  m.skin.on(0, () => undefined); for (const r of","  for (const r of"),
 ("  void V\n",""),
])
# ---------------- Wen
sub('src/world/folk/stars/wen.ts',[
 ("eye: [0.37, 0.03, 0.225, 0.245]","eye: [0.375, 0.03, 0.235, 0.255]"),
 ("brow: [0.385, 0.50, 0.19, 0.042, 0.055]","brow: [0.385, 0.52, 0.20, 0.054, 0.055]"),
 ("import { cat } from '../props'","import { cat, paddle } from '../props'"),
 ("  const features: Features","  const sign = paddle(m, 1)\n  const features: Features"),
 ("habit: ['hang', 'hang'], busy: [false, false], full: [null, null], mood: 'smile', wide: 0.27,","habit: ['pocket', 'paddle'], busy: [false, true], full: [null, [0.82, 0.76, 0.8]], mood: 'smile', scene: [['smile', 'you', 2.6], ['oh', 1, 1.4], ['grin', 0, 2.4], ['kind', 'you', 2.0], ['tongue', 1, 1.6]], wide: 0.27,"),
 ("    carry: pet,\n","    carry: (r, dt, t) => { pet(r, dt, t); sign.flip(r, dt, t) },\n"),
])
