/**
 * UNLIT, the sign over the roofs. Somebody built it: five letters as tall as a house, each one a wooden box that is open to the front, as on the old theatres, with a
 * rim that keeps the light in, a painted face, and lamps you can count. They stand on one long beam, the beam lies on three towers of timber like the one of the lift,
 * and the towers stand in the harbour behind the first houses of the quay. It is always there: in the first picture, when you walk below it, when the moths take its lamps,
 * and when the first word brings three letters back. How such signs are built and lit, with photos and numbers: docs/research/real/roof-letters.md.
 *
 * In metres: x along the street from the middle of the sign, y up from the sea, z towards us (0 is the painted face of the letters).
 */
import { Group, Mesh, Vector3, type PerspectiveCamera } from 'three'
import { ZONES } from '../render/shaders'
import { haloMesh } from './extras'
import { lathe, Shape, tris } from './fronts/tower/build'
import { cord, wood } from './fronts/tower/forms'
import { moved } from './fronts/tower/kit'
import { Kit, Notes, type Halo } from './kit'
import { Make } from './make'
import type { Built } from './island'
import type { Piece, Rule } from './pieces'
import { Pen, Sink, type V2, type V3 } from './pen'
import { LIT } from './prop'
import { geometry, ready, type Ready } from './ready'
import { at, yawAt } from './strip'
import type { World } from './world'

/** Our own sign letters (Unlit Sign), 670 high, corner by corner, so the roof says it in the same hand as every shop. from: where each begins. The gaps are not the font's: for the eye there is the same amount of night between every two. */
const FONT: { from: number; p: V2[]; /** where its lamps run: down the middle of every stroke that is wide enough */ lamps: V2[][] }[] = [
  { from: 0, p: [[700, 670], [700, 635], [651, 634], [651, 0], [619, 0], [491, 84], [450, 44], [402, 12], [349, -8], [293, -15], [229, -8], [175, 14], [132, 51], [100, 103], [81, 171], [75, 256], [75, 634], [26, 635], [26, 670], [293, 670], [293, 635], [244, 634], [244, 281], [248, 225], [261, 179], [282, 144], [310, 118], [345, 103], [386, 98], [439, 104], [485, 121], [485, 634], [436, 635], [436, 670]], lamps: [[[160, 618], [160, 262], [180, 141], [222, 90], [270, 55], [330, 44], [394, 55], [452, 82]], [[568, 618], [568, 96]]] },
  { from: 774, p: [[700, 670], [700, 635], [651, 634], [625, 1], [504, 0], [143, 568], [181, 36], [240, 35], [240, 0], [36, 0], [36, 35], [85, 36], [102, 634], [53, 635], [53, 670], [300, 670], [591, 219], [565, 634], [506, 635], [506, 670]], lamps: [[[221, 612], [560, 84]], [[131, 400], [134, 78]], [[608, 618], [607, 340]]] },
  { from: 1544, p: [[543, 199], [543, 0], [36, 0], [36, 35], [85, 36], [85, 634], [36, 635], [36, 670], [360, 670], [360, 635], [251, 634], [251, 38], [334, 70], [418, 106], [502, 148], [504, 198]], lamps: [[[168, 618], [168, 60]], [[250, 22], [376, 44], [500, 76]]] },
  { from: 2134, p: [[36, 35], [85, 36], [85, 634], [36, 635], [36, 670], [300, 670], [300, 635], [251, 634], [251, 36], [300, 35], [300, 0], [36, 0]], lamps: [[[168, 618], [168, 52]]] },
  { from: 2520, p: [[592, 670], [592, 476], [553, 477], [551, 527], [486, 572], [429, 608], [380, 636], [380, 36], [459, 35], [459, 0], [135, 0], [135, 35], [214, 36], [214, 636], [165, 608], [108, 572], [43, 527], [41, 477], [2, 476], [2, 670]], lamps: [[[54, 600], [130, 630], [215, 646], [297, 648], [379, 646], [464, 630], [540, 600]], [[297, 570], [297, 52]]] },
]
const WIDE = 3086, HIGH = 10.4, K = HIGH / 670
/** the beam's upper edge, where the letters stand, and how far behind the front of the houses all of it is */
const FOOT = 22.4, BEHIND = 26
/** the letters' own zones: in them the light goes on and off lamp by lamp */
const FIRST = ZONES - 6
/** the zone of the lantern that hangs under them */
const HOOK = FIRST - 1
/** how far the beam reaches past the letters, and how much air there is between its end and the tower of the lift */
const OVER = 1.1, AIR = 4.4
/** how far their rim stands out to the side and to the front, and how deep the boxes are */
const RIM = 0.27, PROUD = 0.36, DEEP = 1.05
const V = new Vector3(), Z: V3 = [0, 0, 1], N2 = (x: number, y: number): V2 => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] }

const RULES: Record<string, Rule> = {
  box: ['bone board', { wear: 1.1, lines: 0.5, ink: 1.6 }], face: ['#d2861f board', { wear: 0.9, lines: 0.7, ink: 0.5 }], bulb: ['bulb skin', { lines: 0, ink: 0 }], socket: ['iron metal', { lines: 0, ink: 0 }],
  beam: ['dark planks', { wear: 0.6, lines: 0.8, ink: 1.6 }], leg: ['dark planks', { wear: 0.5, lines: 0.7, ink: 1.25 }], brace: ['dark plank', { wear: 0.4, lines: 0.5, ink: 1 }], wire: ['iron metal', { lines: 0, ink: 0.8 }],
}

/** A letter's box: its outside, the rim you look at and the inside wall. Its paper is laid in long strips round it. */
function trough(P: V2[]): Shape {
  const S = new Shape(), n = P.length
  const B = P.map((q, i): V2 => { const a = P[(i + n - 1) % n]!, b = P[(i + 1) % n]!, e = N2(q[0] - a[0], q[1] - a[1]), f = N2(b[0] - q[0], b[1] - q[1]), m = N2(e[1] + f[1], -e[0] - f[0]), c = Math.max(0.5, m[0] * e[1] - m[1] * e[0]); return [q[0] + (m[0] * RIM) / c, q[1] + (m[1] * RIM) / c] })
  let u = 0
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, l = Math.hypot(P[j]![0] - P[i]![0], P[j]![1] - P[i]![1]), e = N2(P[j]![0] - P[i]![0], P[j]![1] - P[i]![1]), w: V3 = [e[1], -e[0], 0], p = (q: V2, z: number): V3 => [q[0], q[1], z], row = (v: number): [V2, V2] => [[u, v], [u + l, v]]
    const [a0, a1] = row(0), [b0, b1] = row(DEEP + PROUD), [c0, c1] = row(0.05), [d0, d1] = row(0.05 + RIM), [e0, e1] = row(0.4), [f0, f1] = row(0.4 + PROUD)
    S.quad(p(B[i]!, -DEEP), p(B[j]!, -DEEP), p(B[j]!, PROUD), p(B[i]!, PROUD), a0, a1, b1, b0, 0, w)
    S.quad(p(B[i]!, PROUD), p(B[j]!, PROUD), p(P[j]!, PROUD), p(P[i]!, PROUD), c0, c1, d1, d0, 0, Z)
    S.quad(p(P[i]!, PROUD), p(P[j]!, PROUD), p(P[j]!, 0), p(P[i]!, 0), e0, e1, f1, f0, 0, [-w[0], -w[1], 0])
    u += l
  }
  return S
}
/** Its painted face. The brush went up and down, in strokes as wide as an arm reaches. */
function face(P: V2[]): Shape { const S = new Shape(), uv = (q: V2): V2 => [q[1] * 0.4, q[0] * 0.4], p = (q: V2): V3 => [q[0], q[1], 0]; for (const [a, b, c] of tris(P)) S.tri(p(P[a]!), p(P[b]!), p(P[c]!), uv(P[a]!), uv(P[b]!), uv(P[c]!), 0, Z); return S }
/** places along a line, evenly, both ends included */
function even(line: V2[], step: number): V2[] {
  const l = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i]![0], q[1] - line[i]![1])), all = l.reduce((a, b) => a + b, 0), n = Math.max(1, Math.round(all / step))
  return Array.from({ length: n + 1 }, (_, k) => { let s = (all * k) / n, i = 0; while (i < l.length - 1 && s > l[i]!) s -= l[i++]!; const t = s / l[i]!; return [line[i]![0] + (line[i + 1]![0] - line[i]![0]) * t, line[i]![1] + (line[i + 1]![1] - line[i]![1]) * t] })
}

/** Where the letters stand, in metres of the sign: P their outlines, c their middles, spots their lamps. A carpenter set them up: none stands quite straight. */
const LETTERS = FONT.map((l, i) => {
  const lean = [0.006, -0.004, 0.005, -0.006, 0.004][i]!, x0 = (l.from - WIDE / 2) * K, mid = (Math.min(...l.p.map(q => q[0])) + Math.max(...l.p.map(q => q[0]))) / 2, to = ([x, y]: V2): V2 => [x0 + (x - 26) * K - (y - 335) * K * lean, FOOT + (y + 15) * K + (x - mid) * K * lean * 0.5]
  const area = l.p.reduce((a, q, k) => { const r = l.p[(k + 1) % l.p.length]!; return a + q[0] * r[1] - r[0] * q[1] }, 0)
  return { P: (area < 0 ? [...l.p].reverse() : l.p).map(to), c: to([mid, 335]), spots: l.lamps.flatMap(line => even(line, 66)).map(to), zone: FIRST + i }
})
/** where the lantern hangs */
const ARM = (FONT[1]!.from - 40 - WIDE / 2) * K

/** Everything you see of it, painted: the letters with their lamps, the timber that holds them, and the lantern somebody left hanging there. It needs nothing of the game, so the helper beside it draws it while letters and paint are still on their way (raise.ts). */
export function signOnRoofs(): Built {
  const p = new Pen(new Sink()).free(0, 0, 0), notes = new Notes(); p.paint = new Sink(true); p.marks = new Sink(true); p.repaint = true
  const paint = (zone: number, seed: number, draw: (put: (name: string, of: string, S: Shape) => void) => void): void => { const list: Piece[] = []; draw((name, of, S) => { list.push({ name, of, S }) }); p.zone = zone; new Make(p, seed).pieces(list, RULES) }
  LETTERS.forEach(({ P, spots, zone }, i) => {
    paint(LIT, 10 + i, put => { put('box', 'box', trough(P)); put('face', 'face', face(P)) })
    paint(LIT, 20 + i, put => spots.forEach(([x, y], k) => put('socket' + k, 'socket', moved(lathe([[0.2, 0], [0.2, 0.1], [0.13, 0.14]], 7), ([a, b, d]): V3 => [x + a, y + d, b]))))
    paint(zone, 30 + i, put => spots.forEach(([x, y], k) => put('bulb' + k, 'bulb', moved(lathe([[0.1, 0], [0.24, 0.13], [0.3, 0.3], [0.24, 0.47], [0.1, 0.57], [0, 0.6]], 8), ([a, b, d]): V3 => [x + a, y + d, b + 0.06]))))
  })
  p.flag = 2; paint(LIT, 40, frame); p.flag = 0 // like the houses behind: quieter and bluer than the street in front of them
  paint(LIT, 41, put => put('arm', 'wire', cord([[ARM, FOOT - 0.5, -0.1], [ARM, FOOT - 0.3, 0.9], [ARM, FOOT - 0.42, 1.9]], 0.07)))
  p.zone = HOOK; new Kit(p, notes, 5).lantern(ARM, FOOT - 0.5, 1.9, 2.1, 12)
  return { sink: p.sink, paint: p.paint, marks: p.marks, notes }
}
/** What holds them: a long beam, three towers with arms that prop it up, and rails and struts behind the letters so that no storm tips them over. */
function frame(put: (name: string, of: string, S: Shape) => void): void {
  const half = (WIDE / 2) * K, towers = [-0.62, 0, 0.62].map(t => t * half), back = -3.6
  const line = (a: V3, b: V3, n = 2): V3[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, a[2] + ((b[2] - a[2]) * i) / n])
  const timber = (name: string, of: string, a: V3, b: V3, w: number, d = w, n = 2): void => put(name, of, wood(line(a, b, n), w, d, Z, { seed: name, edge: 0.06, crooked: 0.02, chip: 0.05 }))
  for (const [i, z] of [-0.55, back].entries()) { timber('beamA' + i, 'beam', [-half - OVER, FOOT - 0.45, z], [0.4, FOOT - 0.45, z], 0.85, 0.8, 5); timber('beamB' + i, 'beam', [0.1, FOOT - 0.43, z], [half + OVER, FOOT - 0.45, z], 0.8, 0.8, 5) }
  for (const [i, h] of [0.27, 0.74].entries()) timber('rail' + i, 'brace', [-half + 0.6, FOOT + HIGH * h, -DEEP - 0.2], [half - 0.6, FOOT + HIGH * h, -DEEP - 0.2], 0.3, 0.3, 6)
  towers.forEach((x, t) => {
    const wide = (y: number): number => 1.35 + (FOOT - y) * 0.045, rungs = [17.8, 13, 8.2, 3.4]
    for (const [k, z] of [-0.55, back].entries()) {
      for (const s of [-1, 1]) timber(`leg${t}${k}${s}`, 'leg', [x + s * wide(-3), -3, z], [x + s * wide(FOOT - 0.9), FOOT - 0.9, z], 0.42, 0.42, 3)
      for (const s of [-1, 1]) if (Math.abs(x + s * 5.6) < half + 0.6) timber(`arm${t}${k}${s}`, 'brace', [x + s * wide(15.4), 15.4, z], [x + s * 5.6, FOOT - 0.85, z], 0.32, 0.3)
      let y1 = FOOT - 1.2
      for (const [j, y0] of rungs.entries()) {
        timber(`rung${t}${k}${j}`, 'brace', [x - wide(y0) - 0.3, y0, z + 0.3], [x + wide(y0) + 0.3, y0, z + 0.3], 0.28, 0.18)
        if (!k) { timber(`crossA${t}${j}`, 'brace', [x - wide(y0), y0, z + 0.34], [x + wide(y1), y1, z + 0.34], 0.2, 0.12); timber(`crossB${t}${j}`, 'brace', [x + wide(y0), y0, z + 0.2], [x - wide(y1), y1, z + 0.2], 0.2, 0.12) }
        y1 = y0
      }
    }
    for (const s of [-1, 1]) timber(`strut${t}${s}`, 'brace', [x + s * 1.2, FOOT, back], [x + s * 1.2, FOOT + HIGH * 0.74, -DEEP - 0.3], 0.26)
  })
}

export class Title {
  readonly group = new Group()
  /** the metre of the street its middle stands behind, and those of its letters */
  readonly s: number
  readonly at: number[] = []
  /** what the letters shine on: themselves, their neighbours, the roofs below and the water (world.ts, lights) */
  readonly lamps: { p: V3; r: number }[] = []
  /** how much of each letter is alight, 0 to 1 */
  readonly on = [0, 0, 0, 0, 0]
  private halos: Mesh
  private mids: Vector3[] = []; private far: number[] = []; private seen = [0, 0, 0, 0, 0, 0]

  /** It stands left of the lift, so that nobody has it in the way who rides up there. drawn: what the helper has made of signOnRoofs, if it's there already. */
  constructor(private w: World, drawn?: Ready) {
    const lift = w.island.lots.findIndex(l => l.id === 'pier-5'), s = (this.s = w.lot(Math.max(0, lift)).s - AIR - OVER - (WIDE / 2) * K)
    const o = at(s, BEHIND, 0), g = this.group; g.position.set(o.x, o.y, o.z); g.rotation.y = yawAt(s); g.updateMatrixWorld(true)
    const halos: Halo[] = [], out = (x: number, y: number, z: number): V3 => { const v = g.localToWorld(new Vector3(x, y, z)); return [v.x, v.y, v.z] }
    LETTERS.forEach(({ c, spots, zone }, i) => {
      const m = (this.mids[i] = new Vector3(...out(c[0], c[1], 0))); w.ink.zones[zone]!.set(m.x, m.y, m.z, -1); w.ink.spans[zone]!.set(-1e5, -1e5, 1e4, 0)
      this.at[i] = s + c[0]; this.far[i] = Math.max(...spots.map(q => Math.hypot(q[0] - c[0], q[1] - c[1]))) + 0.8
      // the air shines with them: a little round every lamp, and more of it behind the letter, where it lies over nothing you have to read
      for (const [x, y] of spots) halos.push({ p: out(x, y, 0.72), zone, size: 0.62, power: 1, tint: 0 }, { p: out(x, y, 0.7), zone, size: 2, power: 0.34, tint: 0 })
      halos.push({ p: out(c[0], c[1], -2), zone, size: HIGH * 1.15, power: 0.42, tint: 0 })
      this.lamps.push({ p: out(c[0], c[1], 6.5), r: 0 })
    })
    // Whoever looks after the lamps has left a lantern hanging: it shines on the two letters that are out
    w.ink.zones[HOOK]!.set(...out(ARM, FOOT, 1.9), -1); w.ink.spans[HOOK]!.set(-1e5, -1e5, 1e4, 0)
    const r = drawn ?? ready(signOnRoofs()); for (const l of r.notes.lamps) this.lamps.push({ p: out(...l.p), r: 0 })
    for (const [n, mat, order] of [[r.paint, w.paint!.solid, 0], [r.marks, w.paint!.marks, 3]] as const) { if (!n) continue; const m = new Mesh(geometry(n), mat); m.renderOrder = order; g.add(m) }
    this.halos = haloMesh(halos, w.ink.halo); this.halos.renderOrder = 4; w.scene.add(g, this.halos)
  }

  /** How much of a letter is alight: 0 it is out, 1 all of it. Between them the light runs from its middle to its ends, lamp by lamp. */
  light(i: number, k: number): void { this.on[i] = k; this.w.ink.zones[FIRST + i]!.w = k <= 0 ? -1 : this.far[i]! * k + 10 * Math.max(0, (k - 0.6) / 0.4) ** 2; this.lamps[i]!.r = k <= 0 ? 0 : 13 * Math.min(1, k * k * 1.1) }
  /**
   * What shines right now for the picture we see: the lamps of the letters that are in it. They come before all the others of the street, so nobody ever sees a letter whose bulbs burn over dark wood, and
   * out of the picture they cost nothing. A weak computer has room for a few lamps only and gets two big ones for all five letters.
   */
  shining(dt: number, cam: PerspectiveCamera, room: number): { p: V3; r: number }[] {
    const l = this.lamps.flatMap((q, i) => { const v = V.set(...q.p).project(cam), sees = v.z < 1 && Math.abs(v.x) < 1.25 && Math.abs(v.y) < 1.3; this.seen[i] = Math.max(0, Math.min(1, this.seen[i]! + (sees ? 3 : -3) * dt)); const k = this.seen[i]!, r = q.r * k * (2 - k); return r > 0.02 ? [{ p: q.p, r, i }] : [] }) // (they come within a third of a second, well before they are in the picture)
    if (room > 9 || l.length < 3) return l
    return [[0, 1], [2, 3, 4]].flatMap(of => { const a = l.filter(q => of.includes(q.i)); if (!a.length) return []; const all = a.reduce((n, q) => n + q.r, 0), at = (c: 0 | 1 | 2): number => a.reduce((n, q) => n + q.p[c] * q.r, 0) / all; return [{ p: [at(0), at(1), at(2)], r: Math.hypot(...a.map(q => q.r)) }] })
  }
  /** the lantern under them */
  lantern(on: boolean): void { this.w.ink.zones[HOOK]!.w = on ? 40 : -1; this.lamps[5]!.r = on ? 12 : 0 }
  dispose(): void {
    this.group.removeFromParent(); this.halos.removeFromParent(); this.halos.geometry.dispose(); this.group.traverse(o => { if (o instanceof Mesh) o.geometry.dispose() })
    for (let i = HOOK; i < FIRST + 5; i++) this.w.ink.zones[i]!.set(0, -999, 0, -1); if (this.w.title === this) this.w.title = null
  }
}
