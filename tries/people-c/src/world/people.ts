/**
 * Everybody who lives in the Six Wicks. A person is modelled once (`folk/`) and then moves by
 * itself: every pose only says where hands, feet, head and face would like to be, and springs
 * take them there, so people breathe, blink, look at you and never snap.
 */
import { Matrix4, Mesh, Quaternion, Vector3, type BufferGeometry, type RawShaderMaterial } from 'three'
import type { OwnerLook } from '../content/town'
import { Bones } from './bones'
import { Act, drift, lengths, type Pose } from './folk/act'
import { modelOf, type Model } from './folk/cast'
import { Face, type MoodName } from './folk/face'
import { Chain } from './folk/hang'
import { CLOSE, STREET } from './folk/parts'
import { arm, CHEST, FOOT, HAND, HEAD, HIPS, leg, type Side, type Want } from './folk/rig'
import { rng } from './pen'

export type { Pose }
export interface Colours { skin: string; hair: string; top: string; low: string; trim: string; shoe: string }
/** something bigger than a book that somebody plays or carries in front of them */
export type Holds = 'fiddle' | 'squeezebox' | 'drum' | 'tray' | 'basket' | 'net'
const SKIN = ['skin', 'skinMid', 'skinDark', 'skinDeep'], HAIR = ['hair', 'hair', 'wood', 'redDark', 'cloth', 'mustard'], TOP = ['mint', 'coral', 'teal', 'mustard', 'rose', 'plum', 'stripeB', 'cream', 'violet', 'jade'], LOW = ['navy', 'pants', 'plum', 'wood', 'iron', 'teal']
export function coloursOf(look: OwnerLook, seed: number): Colours {
  const h = Math.imul(seed + 1, 2654435761) >>> 0, r = rng(h), top = TOP[(h >>> 7) % TOP.length]!, low = r.pick(LOW.filter(x => x !== top)), trim = r.pick(['mustard', 'coral', 'cloth', 'teal', 'bloom', 'mint'].filter(x => x !== top && x !== low))
  return { skin: SKIN[(h >>> 3) % 4]!, hair: look.build === 'old' ? 'cloth' : r.pick(HAIR.slice(0, look.build === 'child' ? 4 : 6)), top, low, trim, shoe: r.pick(['navy', 'wood', 'redDark']) }
}

// ---- a pose as one long list of numbers, so one kind of spring can carry all of them
const N = 61, H0 = 15, F0 = 47
const OMEGA = new Float32Array(N), ZETA = new Float32Array(N)
for (let i = 0; i < N; i++) { OMEGA[i] = 9; ZETA[i] = 0.62 }
for (const i of [9, 10, 11]) { OMEGA[i] = 10.5; ZETA[i] = 0.6 }
OMEGA[14] = 40; ZETA[14] = 1
for (const s of [0, 1]) { for (let i = 0; i < 16; i++) { const k = H0 + s * 16 + i; OMEGA[k] = i < 3 ? 13 : i < 7 ? 10 : i < 13 ? 14 : 19; ZETA[k] = i < 3 ? 0.62 : i < 13 ? 0.8 : 0.7 } for (let i = 0; i < 7; i++) { OMEGA[F0 + s * 7 + i] = 15; ZETA[F0 + s * 7 + i] = 0.95 } }
function flat(w: Want, a: Float64Array): void {
  const put = (i: number, v: Vector3): void => { a[i] = v.x; a[i + 1] = v.y; a[i + 2] = v.z }
  put(0, w.root); a[3] = w.lean; a[4] = w.turn; a[5] = w.roll; a[6] = w.bend; a[7] = w.side; a[8] = w.twist; a[9] = w.nod; a[10] = w.look; a[11] = w.tilt; a[12] = w.shrug[0]; a[13] = w.shrug[1]; a[14] = w.breath
  for (const s of [0, 1] as Side[]) { const h = w.hands[s], k = H0 + s * 16, f = w.feet[s], j = F0 + s * 7; put(k, h.at); a[k + 3] = h.free; put(k + 4, h.pole); put(k + 7, h.dir); put(k + 10, h.palm); a[k + 13] = h.curl; a[k + 14] = h.first; a[k + 15] = h.thumb; put(j, f.at); a[j + 3] = f.yaw; a[j + 4] = f.pitch; a[j + 5] = f.toe; a[j + 6] = f.pole }
}
function fill(w: Want, a: Float64Array): void {
  w.root.set(a[0]!, a[1]!, a[2]!); w.lean = a[3]!; w.turn = a[4]!; w.roll = a[5]!; w.bend = a[6]!; w.side = a[7]!; w.twist = a[8]!; w.nod = a[9]!; w.look = a[10]!; w.tilt = a[11]!; w.shrug[0] = a[12]!; w.shrug[1] = a[13]!; w.breath = a[14]!
  for (const s of [0, 1] as Side[]) { const h = w.hands[s], k = H0 + s * 16, f = w.feet[s], j = F0 + s * 7; h.at.set(a[k]!, a[k + 1]!, a[k + 2]!); h.free = a[k + 3]!; h.pole.set(a[k + 4]!, a[k + 5]!, a[k + 6]!); h.dir.set(a[k + 7]!, a[k + 8]!, a[k + 9]!); h.palm.set(a[k + 10]!, a[k + 11]!, a[k + 12]!); h.curl = a[k + 13]!; h.first = a[k + 14]!; h.thumb = a[k + 15]!; f.at.set(a[j]!, a[j + 1]!, a[j + 2]!); f.yaw = a[j + 3]!; f.pitch = a[j + 4]!; f.toe = a[j + 5]!; f.pole = a[j + 6]! }
}
const M = new Matrix4(), V = new Vector3(), W = new Vector3(), Q = new Quaternion()
const turnOf = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a))
const TALK: MoodName[] = ['ah', 'eh', 'oh', 'mm', 'eh', 'ah', 'eh']

export class Folk {
  readonly mesh: Mesh
  pose: Pose = 'idle'
  readonly at = new Vector3()
  yaw = 0; zone = 0
  /** metres a second, forwards */
  pace = 0
  /** how loud they are talking, 0 to 1 */
  voice = 0
  /** what they look at, in the world */
  look: Vector3 | null = null
  /** where the reader's eye is, so faces stay turned to them */
  static reader: Vector3 | null = null
  readonly tall: number
  readonly model: Model
  /** shows the person as they were modelled, arms out: for the bench */
  bind = false; mood: MoodName | null = null
  private row: number; private geo: BufferGeometry
  readonly face: Face; private act: Act; private chains: Chain[]
  private want: Want; private aim = new Float64Array(N); private x = new Float64Array(N); private v = new Float64Array(N)
  private t = 0; private T: number; private was: Pose = 'idle'; private started = false
  private lastAt = new Vector3(); private lastYaw = 0; private lastRoot = new Vector3(); private pull = new Vector3()
  private dart: [number, number] = [0, 0]; private dartIn = 1; private syll = 0; private rand: () => number

  constructor(private bones: Bones, mat: RawShaderMaterial, readonly who: OwnerLook, seed: number, _colours: Partial<Colours> = {}, _holds?: Holds, close = false) {
    const m = (this.model = modelOf(who, seed, close ? CLOSE : STREET)), r = m.m.rig; r.keep = m.clear; this.rand = rng(seed * 7919 + 13); this.T = this.rand() * 50
    this.row = bones.take(); this.tall = m.tall; this.geo = m.m.skin.geometry(); this.mesh = new Mesh(this.geo, mat); this.mesh.matrixAutoUpdate = false; this.mesh.frustumCulled = false
    this.face = new Face(m.features, m.fit.mood, rng(seed * 7 + 1)); this.act = new Act({ ...m.fit, ...lengths(r) }, this.rand); this.chains = m.chains.map(c => new Chain(c))
    const hand = (s: Side): Want['hands'][0] => ({ at: r.rest[arm(s, HAND)]!.clone(), free: 0, pole: new Vector3(s ? 0.5 : -0.5, -0.2, -1), dir: new Vector3(), palm: new Vector3(), curl: 0.2, first: 0.1, thumb: 0.15 })
    this.want = { root: new Vector3(), lean: 0, turn: 0, roll: 0, bend: 0, side: 0, twist: 0, nod: 0, look: 0, tilt: 0, shrug: [0, 0], hands: [hand(0), hand(1)], feet: [0, 1].map(s => ({ at: r.rest[leg(s as Side, FOOT)]!.clone(), yaw: 0, pitch: 0, toe: 0, pole: 0 })) as Want['feet'], breath: 0 }
  }
  /** A small hop, or a start at a later moment, so nobody moves in step. */
  jump(k: number): void { this.T += k }

  update(dt: number): void {
    const { model, want: w, act, x, v, aim } = this, r = model.m.rig; dt = Math.min(dt, 1 / 20)
    this.t += dt; this.T += dt
    if (this.pose !== this.was) { this.was = this.pose; this.t = 0 }
    // ---- what the pose wants
    const calm = act.pose(this.pose, w, dt, this.t, this.T, this.pace, this.voice), walking = this.pose === 'walk' || Math.abs(this.pace) > 0.05
    if (this.pose !== 'asleep') w.breath = Math.sin(this.T * (this.pose === 'cheer' || this.pose === 'dance' ? 3.4 : 1.55))
    this.watch(dt, w, walking)
    this.model.live?.(w, this.T, this.pose, this.voice)
    this.guard(w)
    flat(w, aim)
    // ---- springs carry the body there: first a little the other way, then too far, then home
    if (!this.started) { x.set(aim); this.lastAt.copy(this.at); this.lastYaw = this.yaw }
    const wind = this.t < 0.12 && !walking ? -0.16 : 1, heft = 1 - model.fit.heft * 0.28
    for (let i = 0; i < N; i++) {
      if (walking && i >= F0) { v[i] = 0; x[i] = x[i]! + (aim[i]! - x[i]!) * Math.min(1, this.t < 0.25 ? dt * 16 : 1); continue }
      const o = OMEGA[i]! * (i < F0 ? heft : 1), to = i < F0 && i !== 14 && wind < 0 ? x[i]! + (aim[i]! - x[i]!) * wind : aim[i]!
      v[i]! += ((to - x[i]!) * o * o - 2 * ZETA[i]! * o * v[i]!) * dt; x[i]! += v[i]! * dt
    }
    fill(w, x)
    if (this.bind) { for (let i = 0; i < r.n; i++) this.bones.set(this.row, i, M.identity()); this.finish(dt, calm); return }
    for (const s of [0, 1] as Side[]) model.clear(w.hands[s].at, 0.028)
    r.trunk(w); r.legs(w); r.arms(w, this.t < 0.02 ? 1 : dt); r.jaw(this.face.jaw * 0.022 * (model.tall / 1.7))
    // ---- what hangs on them comes a moment later
    const c = Math.cos(-this.yaw), k = Math.sin(-this.yaw), dx = this.at.x - this.lastAt.x, dz = this.at.z - this.lastAt.z, turned = this.started ? turnOf(this.yaw - this.lastYaw) : 0
    const went = V.set(this.started ? dx * c + dz * k : 0, this.started ? this.at.y - this.lastAt.y : 0, this.started ? -dx * k + dz * c : 0); if (went.lengthSq() > 1) went.set(0, 0, 0)
    const inv = 1 / Math.max(dt, 1e-3), rx = (r.p[HIPS]!.x - this.lastRoot.x) * inv, ry = (r.p[HIPS]!.y - this.lastRoot.y) * inv, rz = (r.p[HIPS]!.z - this.lastRoot.z) * inv
    this.pull.lerp(W.set(-(went.x * inv + rx) * 0.32 + 0.02 * drift(this.T, 11), 0, -(went.z * inv + (walking && went.lengthSq() < 1e-9 ? Math.abs(this.pace) : 0) + rz) * 0.24), Math.min(1, dt * 9))
    r.skirt(dt, this.pull, Math.max(0, -ry) * 0.12, 1)
    const air = W.set(0.35 * drift(this.T, 21), 0, walking && went.lengthSq() < 1e-9 ? -Math.abs(this.pace) * 6 : 0.2 * drift(this.T, 22))
    for (const ch of this.chains) ch.update(r, dt, went, turned, air, (p, far) => this.outOfBody(p, far))
    model.carry?.(r, dt, this.T, this.pose, w)
    this.lastRoot.copy(r.p[HIPS]!); this.lastAt.copy(this.at); this.lastYaw = this.yaw; this.started = true
    for (let i = 0; i < r.n; i++) this.bones.set(this.row, i, r.matrix(i, M))
    this.finish(dt, calm)
  }
  /** Pushes a point out of the coat, wherever the chest has gone. */
  private outOfBody(p: Vector3, far: number): void { const r = this.model.m.rig; Q.copy(r.q[CHEST]!).invert(); p.sub(r.p[CHEST]!).applyQuaternion(Q).add(r.rest[CHEST]!); this.model.clear(p, far); p.sub(r.rest[CHEST]!).applyQuaternion(r.q[CHEST]!).add(r.p[CHEST]!) }

  /** Whatever hands and what they hold are doing, they stay beside the face as the reader sees it, never in front of it. */
  private guard(w: Want): void {
    const f = this.model, fit = this.act.fit, turn = this.toReader - w.turn - w.twist, c = Math.cos(turn), k = Math.sin(turn), H = f.head.c, wide = fit.wide
    for (const s of [0, 1] as Side[]) {
      const full = fit.full[s], h = w.hands[s]; if ((this.pose === 'think' && s === this.act.lead) || (!full && this.pose === 'cold') || (fit.busy[s] && fit.habit[s] === 'mic')) continue
      const d = V.copy(h.dir).normalize(), up = W.crossVectors(h.palm, d).normalize().multiplyScalar((s ? 1 : -1) * (full?.[3] ?? 0)), long = full?.[4] ?? 0.1, far = full?.[5] ?? 0.05; let push = 0
      for (let i = 0; i < 4; i++) {
        const e = i / 3, x = h.at.x + d.x * 0.42 * fit.hand + up.x * long * e - H.x, y = h.at.y + d.y * 0.42 * fit.hand + up.y * long * e - H.y, z = h.at.z + d.z * 0.42 * fit.hand + up.z * long * e - H.z
        const side = x * c - z * k, ahead = x * k + z * c, need = wide + (i === 0 ? 0.05 : i === 3 ? far : 0.03) + 0.02; if (ahead < -0.04 || Math.abs(y) > need) continue
        const want = (s ? 1 : -1) * Math.sqrt(need * need - y * y); if (s ? side < want : side > want) push = s ? Math.max(push, want - side) : Math.min(push, want - side)
      }
      push = Math.max(-0.4, Math.min(0.4, push)); h.at.x += c * push; h.at.z -= k * push
    }
  }
  /** which way the reader is, seen from this person */
  private toReader = 0

  /** Turns head and eyes to what they look at, and never so far that the reader loses the face. */
  private watch(dt: number, w: Want, walking: boolean): void {
    const f = this.model, eye = W.copy(f.head.c), asleep = this.pose === 'asleep'
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), ex = this.at.x + eye.x * c + eye.z * s, ey = this.at.y + eye.y, ez = this.at.z - eye.x * s + eye.z * c, sight = walking ? 'you' : this.act.sight
    if (this.act.turned && !asleep && this.rand() < 0.7) this.face.blink() // people blink when they look at something else
    const cam = Folk.reader, face = turnOf((cam ? Math.atan2(cam.x - ex, cam.z - ez) : Math.atan2(this.at.x, this.at.z)) - this.yaw)
    this.toReader = face
    let yaw = walking ? 0 : face * 0.35, nod = 0, sure = 0
    if (sight === 'up') { yaw = face + 0.42 * (this.act.lead ? -1 : 1); nod = -0.8; sure = 0.6 } else if (sight === 'off') { yaw = w.turn + w.twist + 0.9 * (this.act.fit.busy[1] ? -1 : 1); sure = 0.6 }
    else if (sight !== 'you' && this.started) { const h = f.m.rig.p[arm(sight, HAND)]!, q = f.m.rig.p[HEAD]!, dx = h.x - q.x, dy = h.y - q.y - 0.12, dz = Math.max(0.1, h.z - q.z); yaw = Math.atan2(dx, dz); nod = -Math.atan2(dy, Math.hypot(dx, dz)); sure = 1 }
    else if (this.look && !asleep) { const dx = this.look.x - ex, dy = this.look.y - ey, dz = this.look.z - ez; yaw = turnOf(Math.atan2(dx, dz) - this.yaw); nod = -Math.atan2(dy, Math.hypot(dx, dz)); if (Math.abs(yaw) > 2.2) { yaw = face * 0.35; nod = 0 } else sure = 1 }
    const body = w.turn + w.twist, far = sight === 'you' ? 0.72 : 0.5, head = Math.min(face + far, Math.max(face - far, yaw * (sure ? 0.8 : 1))), neck = Math.max(-1.15, Math.min(1.15, head - body))
    const tip = Math.max(-0.34, Math.min(0.26, nod * (sight === 'you' ? 0.62 : 0.36))); if (!asleep) {
      // whatever body and neck do, the reader keeps the face
      w.look = Math.min(face + far, Math.max(face - far, body + w.look + neck)) - body; w.nod = Math.min(w.nod + tip, 0.40 - w.lean - w.bend)
    }
    // the eyes go first and further, and they jump
    this.dartIn -= dt; if (this.dartIn < 0) { this.dartIn = 0.35 + this.rand() * (sure ? 2.6 : 1.7); const jump = sure ? 0.16 : 0.6; this.dart = this.rand() < 0.35 ? [0, 0] : [(this.rand() * 2 - 1) * jump, (this.rand() * 2 - 1.1) * jump * 0.45] }
    this.face.gaze = asleep ? [0, 0] : [Math.max(-1, Math.min(1, (sure ? (yaw - head) * 1.7 : (face - head) * 0.5) + this.dart[0])), Math.max(-0.8, Math.min(0.8, (sure ? -(nod - tip) * 1.15 : 0) + this.dart[1]))]
  }
  private finish(dt: number, calm: MoodName): void {
    const face = this.face, m = this.mood ?? calm
    face.say(m)
    if (this.voice > 0.05 && this.pose !== 'asleep') { this.syll -= dt; if (this.syll < 0) { this.syll = 0.075 + this.rand() * 0.085; face.mouth(this.rand() < 0.16 ? 'mm' : TALK[Math.floor(this.rand() * TALK.length)]!, 0.45 + 0.55 * this.voice) } } else face.mouth(null, 0)
    face.update(dt, this.pose === 'asleep'); face.write(this.bones, this.row)
    this.bones.note(this.row, 0, this.zone); this.bones.send(this.row)
    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), k = this.row + 1 // the row travels in the corner of the matrix, see the shader
    this.mesh.matrix.set(c, 0, s, this.at.x * k, 0, 1, 0, this.at.y * k, -s, 0, c, this.at.z * k, 0, 0, 0, k); this.mesh.matrixWorldNeedsUpdate = true
  }
  /** Where the middle of the head is now, in the world: for the lantern, which keeps out of its way. */
  headAt(out: Vector3): Vector3 { const m = this.model, r = m.m.rig; r.place(HEAD, m.head.c, out); const c = Math.cos(this.yaw), s = Math.sin(this.yaw), X = out.x * c + out.z * s, Z = -out.x * s + out.z * c; return out.set(X + this.at.x, out.y + this.at.y, Z + this.at.z) }
  dispose(): void { this.bones.give(this.row); this.geo.dispose() }
}
