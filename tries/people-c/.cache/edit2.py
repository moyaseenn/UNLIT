def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)

# ---------------- a small face says more with less
sub('src/render/face.ts',[
 ("  E.zw *= 1. + .14 * small; Br.y += .045 * small; Br.z *= 1. + .16 * small; Br.w *= 1. + .85 * small; Bt.xy *= 1. + .35 * small; Bt.zw *= 1. + .45 * small;\n  Mo.y += .02 * small; Mo.z *= 1. + .26 * small; Mo.w *= 1. + .42 * small; Mt.x *= 1. + .18 * small; S.y *= 1. - small; S.x *= 1. + .15 * small;\n",
  "  E.zw *= 1. + vec2(.20, .26) * small; Br.y += .075 * small; Br.z *= 1. + .20 * small; Br.w *= 1. + .75 * small; Bt.xy *= 1. + .30 * small; Bt.zw *= 1. + .40 * small;\n  Mo.y += .02 * small; Mo.z *= 1. + .30 * small; Mo.w *= 1. + .45 * small; Mt.x *= 1. + .20 * small; S.y *= 1. - small; S.x *= 1. + .15 * small;\n"),
])
# ---------------- moods one can tell apart from across the street
s=open('src/world/folk/face.ts').read()
a=s.index("export const MOODS = {"); b=s.index("} satisfies Record<string, Mood>")
s=s[:a]+'''export const MOODS = {
  calm,
  kind: mood({ up: [0.95, 0.95], low: [0.84, 0.84], lift: [0.035, 0.035], turn: [-0.05, -0.05], w: 1.12, smile: 0.78, warm: 1 }),
  smile: mood({ up: [0.92, 0.92], low: [0.68, 0.68], lift: [0.07, 0.07], w: 1.28, smile: 1.15, warm: 1.15, laugh: 0.4 }),
  beam: mood({ up: [0, 0], low: [0.3, 0.3], lift: [0.11, 0.11], w: 1.36, open: 0.27, smile: 1.1, round: 0.75, teeth: 1, tongue: 0.6, laugh: 1, warm: 1.4 }),
  grin: mood({ up: [0.95, 0.95], low: [0.66, 0.66], lift: [0.10, 0.08], w: 1.38, open: 0.20, smile: 1.05, round: 0.7, teeth: 1, tongue: 0.4, laugh: 0.5, warm: 1.3 }),
  proud: mood({ up: [0, 0], low: [1, 1], lift: [0.13, 0.13], turn: [-0.08, -0.08], w: 1.05, smile: 0.8, laugh: 0, warm: 1.2 }),
  oh: mood({ up: [1.1, 1.1], lift: [0.14, 0.14], turn: [-0.08, -0.08], w: 0.46, open: 0.18, smile: 0, round: 1, wide: 0.92 }),
  gasp: mood({ up: [1.2, 1.2], low: [1.08, 1.08], lift: [0.20, 0.20], turn: [-0.20, -0.20], w: 0.76, open: 0.40, smile: -0.1, round: 1, teeth: 0.4, tongue: 0.3, wide: 0.70 }),
  ah: mood({ lift: [0.05, 0.05], w: 0.98, open: 0.28, smile: 0.25, round: 0.75, teeth: 0.8, tongue: 0.5 }),
  eh: mood({ lift: [0.03, 0.03], w: 1.2, open: 0.15, smile: 0.45, round: 0.6, teeth: 0.9, tongue: 0.3 }),
  mm: mood({ w: 0.8, smile: 0.05, round: 0.1 }),
  unsure: mood({ up: [0.88, 1.05], turn: [-0.30, 0.06], lift: [-0.01, 0.15], w: 0.8, smile: -0.25, skew: 1.1 }),
  sad: mood({ up: [0.74, 0.74], low: [0.94, 0.94], turn: [-0.44, -0.44], lift: [0.05, 0.05], w: 0.88, smile: -0.95, warm: 0.6 }),
  stern: mood({ up: [0.66, 0.66], low: [0.86, 0.86], turn: [0.32, 0.32], lift: [-0.075, -0.075], w: 0.92, smile: -0.5, warm: 0.5 }),
  doubt: mood({ up: [0.55, 0.98], low: [0.78, 0.92], turn: [0.26, -0.12], lift: [-0.085, 0.17], w: 0.88, smile: -0.2, skew: 0.9, warm: 0.6 }),
  smirk: mood({ up: [0.84, 0.76], low: [0.82, 0.70], turn: [0.10, 0.0], lift: [-0.03, 0.12], w: 1.05, smile: 0.6, skew: 1.3, laugh: 0.3 }),
  cold: mood({ up: [0.6, 0.6], low: [0.7, 0.7], turn: [-0.30, -0.30], lift: [0.07, 0.07], w: 0.95, open: 0.10, smile: -0.4, round: 0.35, teeth: 1, warm: 1.6 }),
  asleep: mood({ up: [0, 0], low: [1, 1], lift: [0.03, 0.03], turn: [-0.08, -0.08], w: 0.5, open: 0.08, smile: 0.1, round: 1, warm: 1 }),
  think: mood({ up: [0.86, 1.0], turn: [0.16, -0.08], lift: [-0.05, 0.15], w: 0.62, smile: -0.05, skew: -0.9, round: 0.2 }),
  busy: mood({ up: [0.84, 0.84], low: [0.84, 0.84], turn: [0.22, 0.22], lift: [-0.055, -0.055], w: 0.7, smile: 0.12, skew: 0.7 }),
  tongue: mood({ up: [0.84, 0.84], low: [0.8, 0.8], turn: [0.12, 0.12], lift: [-0.03, 0.03], w: 0.95, open: 0.10, smile: 0.7, round: 0.8, tongue: 1.6, skew: 0.6 }),
'''+s[b:]
s=s.replace('''export type MoodName = keyof typeof MOODS
''','''export type MoodName = keyof typeof MOODS
/** What somebody looks at: the player, one of their own hands (0 left, 1 right), the sky, or something down the street. */
export type Sight = 'you' | 'up' | 'off' | 0 | 1
/** One moment of the little scene everybody plays for themselves while nothing else happens: a face, what it looks at, how many seconds. */
export type Beat = readonly [MoodName, Sight, number]
''')
s=s.replace("    bones.note(row, 2, Math.min(m[0]!, m[0]! * r) * lid, Math.min(m[1]!, m[1]! * r) * lid,","    const low = 1 + 0.42 * Math.min(0, this.at[1]) // lids go down with the eyes\n    bones.note(row, 2, m[0]! * r * lid * low, m[1]! * r * lid * low,")
s=s.replace("const f = this.f, m = this.now, lid = 1 - this.shut, r = f.rest","const f = this.f, m = this.now, lid = 1 - this.shut, r = Math.min(1, f.rest)")
open('src/world/folk/face.ts','w').write(s)

# ---------------- the scene, and what they look at
sub('src/world/folk/act.ts',[
 ("import type { MoodName } from './face'","import type { Beat, MoodName, Sight } from './face'"),
 ("  mood: MoodName\n  /** half the width of head and hat","  mood: MoodName\n  /** what goes on in them while nothing else does, over and over */\n  scene?: readonly Beat[]\n  /** half the width of head and hat"),
 ("export type Habit = 'hang' | 'hip'","export type Habit = 'hang' | 'cord' | 'watch' | 'paddle' | 'hip'"),
 ("  /** how close what they speak into is to the mouth */\n  near = 0\n","  /** how close what they speak into is to the mouth */\n  near = 0\n  /** what they look at, and whether they only just turned to it */\n  sight: Sight = 'you'; turned = false\n"),
 ("  /** a point on the coat: row up the body","  /** The moment of the scene that is on now. */\n  private moment(T: number): Beat {\n    const all = this.fit.scene; if (!all) return [this.fit.mood, 'you', 1]\n    let u = T % all.reduce((n, b) => n + b[2], 0); for (const b of all) { if (u < b[2]) return b; u -= b[2] } return all[0]!\n  }\n  private see(s: Sight): void { this.turned = this.sight !== s; this.sight = s }\n\n  /** a point on the coat: row up the body"),
 ("    const f = this.fit, L = this.lead, O: Side = L ? 0 : 1, g = sgn(L), beat = Math.sin(T * 5.1) * 0.5 + Math.sin(T * 3.3 + 1) * 0.5\n","    const f = this.fit, L = this.lead, O: Side = L ? 0 : 1, g = sgn(L), beat = Math.sin(T * 5.1) * 0.5 + Math.sin(T * 3.3 + 1) * 0.5, now = this.moment(T)\n    const at: Sight = p === 'idle' || p === 'sit' || p === 'lean' || p === 'carry' ? now[1] : p === 'work' ? (T % 6.4 < 4.6 ? L : 'you') : p === 'point' ? (t % 4.2 < 1.3 ? 'off' : 'you') : p === 'think' ? (T % 5.2 < 3.4 ? 'up' : 'you') : 'you'\n    this.see(at)\n"),
 ("      case 'idle': return f.mood\n","      case 'idle': return now[0]\n"),
 ("        w.nod += 0.02; return f.mood\n      }\n      case 'cold'","        w.nod += 0.02; return now[0]\n      }\n      case 'cold'"),
 ("w.lean = -0.05; w.bend -= 0.03; return f.mood }\n      case 'lean'","w.lean = -0.05; w.bend -= 0.03; return now[0] }\n      case 'lean'"),
])
sub('src/world/people.ts',[
 ("    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), ex = this.at.x + eye.x * c + eye.z * s, ey = this.at.y + eye.y, ez = this.at.z - eye.x * s + eye.z * c\n","    const c = Math.cos(this.yaw), s = Math.sin(this.yaw), ex = this.at.x + eye.x * c + eye.z * s, ey = this.at.y + eye.y, ez = this.at.z - eye.x * s + eye.z * c, sight = walking ? 'you' : this.act.sight\n    if (this.act.turned && !asleep && this.rand() < 0.7) this.face.blink() // people blink when they look at something else\n"),
 ("    if (this.look && !asleep) {","    if (sight === 'up') { yaw = face + 0.42 * (this.act.lead ? -1 : 1); nod = -0.42; sure = 0.6 } else if (sight === 'off') { yaw = w.turn + w.twist + 0.9 * (this.act.fit.busy[1] ? -1 : 1); sure = 0.6 }\n    else if (sight !== 'you' && this.started) { const h = f.m.rig.p[arm(sight, HAND)]!, q = f.m.rig.p[HEAD]!, dx = h.x - q.x, dy = h.y - q.y - 0.12, dz = Math.max(0.1, h.z - q.z); yaw = Math.atan2(dx, dz); nod = -Math.atan2(dy, Math.hypot(dx, dz)); sure = 1 }\n    else if (this.look && !asleep) {"),
 ("    if (!asleep) { w.look += neck; w.nod += Math.max(-0.42, Math.min(0.38, nod * 0.62)) }","    const tip = Math.max(-0.34, Math.min(0.26, nod * (sight === 'you' ? 0.62 : 0.36))); if (!asleep) { w.look += neck; w.nod += tip }"),
 ("(sure ? -nod * 0.5 : 0) + this.dart[1]","(sure ? -(nod - tip) * 1.15 : 0) + this.dart[1]"),
 ("const far = sure ? 0.22 : 0.75","const far = sure ? 0.16 : 0.6"),
])
