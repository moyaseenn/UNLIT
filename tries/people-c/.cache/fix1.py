def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:110]); continue
        s=s.replace(a,b,1)
    open(f,'w').write(s)
sub('src/world/folk/rig.ts',[
("  arms(w: Want): void { for (const s of [0, 1] as Side[]) this.arm(s, w.hands[s]) }\n  private arm(s: Side, h: HandWant): void {",
"""  /** Pushes a point out of the coat, seen from the chest at rest; so elbows and forearms go round a belly and never through it. */
  keep: ((p: Vector3, far: number) => void) | null = null
  /** how far every elbow has swung out of its way */
  private swing = [0, 0]
  /** how deep an arm with its elbow here would sink into the coat */
  private sunk(S: Vector3, E: Vector3, T: Vector3): number {
    const C = this.p[CHEST]!, R = this.rest[CHEST]!, back = q4.copy(this.q[CHEST]!).invert(); let n = 0
    for (let i = 0; i < 4; i++) { const p = i === 0 ? b1.copy(S).lerp(E, 0.7) : i === 1 ? b1.copy(E) : b1.copy(E).lerp(T, i === 2 ? 0.35 : 0.7); p.sub(C).applyQuaternion(back).add(R); b2.copy(p); this.keep!(p, 0.042); n += p.distanceTo(b2) }
    return n
  }

  arms(w: Want, dt = 1): void { for (const s of [0, 1] as Side[]) this.arm(s, w.hands[s], dt) }
  private arm(s: Side, h: HandWant, dt: number): void {"""),
("out = Math.sqrt(Math.max(0, la * la - along * along)), E = this.elbow[s]!.copy(S).addScaledVector(line, along).addScaledVector(pole, out)\n",
"""out = Math.sqrt(Math.max(0, la * la - along * along)), E = this.elbow[s]!, base = b3.copy(pole)
    const turn = (a: number): Vector3 => { pole.copy(base).applyAxisAngle(line, a); return E.copy(S).addScaledVector(line, along).addScaledVector(pole, out) }
    turn(0)
    if (this.keep) {
      let best = 0, cost = this.sunk(S, E, T) * 24
      if (cost > 0.12) for (const a of SWINGS) { const c = this.sunk(S, turn(a), T) * 24 + Math.abs(a) * 0.25; if (c < cost) { cost = c; best = a } }
      this.swing[s]! += (best - this.swing[s]!) * Math.min(1, dt * 10); turn(this.swing[s]!)
    }
"""),
("const mb = new Matrix4()\n","const mb = new Matrix4(), q4 = new Quaternion(), b1 = new Vector3(), b2 = new Vector3(), b3 = new Vector3()\n/** the ways round an elbow tries, one after the other */\nconst SWINGS = [0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.4, -1.4, 1.8, -1.8]\n"),
("legs.push([Math.atan2(x, z), Math.hypot(x, z),","legs.push([Math.atan2(x, z), Math.hypot(x, z) * 1.05,"),
])
sub('src/world/people.ts',[
("this.rand = rng(seed * 7919 + 13);","r.keep = m.clear; this.rand = rng(seed * 7919 + 13);"),
("    this.model.live?.(w, this.T, this.pose, this.voice)\n","    this.model.live?.(w, this.T, this.pose, this.voice)\n    this.guard(w)\n"),
("r.trunk(w); r.legs(w); r.arms(w); r.jaw","r.trunk(w); r.legs(w); r.arms(w, this.t < 0.02 ? 1 : dt); r.jaw"),
("  /** Turns head and eyes to what they look at,","""  /** Whatever hands and what they hold are doing, they stay beside the face as the reader sees it, never in front of it. */
  private guard(w: Want): void {
    const f = this.model, fit = this.act.fit, turn = this.toReader - w.turn - w.twist, c = Math.cos(turn), k = Math.sin(turn), H = f.head.c, wide = fit.wide
    for (const s of [0, 1] as Side[]) {
      const full = fit.full[s], h = w.hands[s]; if (this.pose === 'think' || (!full && this.pose === 'cold') || (fit.busy[s] && fit.habit[s] === 'mic')) continue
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

  /** Turns head and eyes to what they look at,"""),
("    let yaw = walking ? 0 : face * 0.35, nod = 0, sure = 0","    this.toReader = face\n    let yaw = walking ? 0 : face * 0.35, nod = 0, sure = 0"),
])
sub('src/world/folk/act.ts',[
("/** How far fingers, first finger and thumb are bent round a thing, and where its long end is: 1 above the thumb, -1 below the little finger, 0 neither. */\nexport type Fist = readonly [number, number, number, -1 | 0 | 1]",
 "/** How far fingers, first finger and thumb are bent round a thing, where its long end is (1 above the thumb, -1 below the little finger, 0 neither), how long that is and how thick at the end. */\nexport type Fist = readonly [curl: number, first: number, thumb: number, end: -1 | 0 | 1, long?: number, thick?: number]"),
("this.reach(w, s, this.beside(s, 0.34) + 0.17 * e * k, 0.88 - 0.05 * Math.abs(e), 0.12,","this.reach(w, s, this.beside(s, 0.40) + 0.16 + 0.16 * e * k, 0.80 - 0.05 * Math.abs(e), 0.16,"),
("this.beside(s, 0.42) + 0.10 * high - 0.12 * down, lerp(-0.35, 0.84, high)","this.beside(s, 0.46) + 0.12 * high - 0.12 * down, lerp(-0.35, 0.80, high)"),
("if (!f.busy[O]) this.habit(w, O, 'hip', T); if (!f.busy[L]) this.habit(w, L, 'pocket', T); return","if (!f.busy[O]) this.habit(w, O, f.full[O] ? f.habit[O] : 'hip', T); if (!f.busy[L]) this.habit(w, L, f.full[L] ? f.habit[L] : 'pocket', T); return"),
])
sub('src/world/folk/stars/dov.ts',[("room: 0.070","room: 0.082")])
