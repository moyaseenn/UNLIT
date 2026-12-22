p='src/world/life/flame.ts'; s=open(p).read()
# ---- header and feelings
s=s.replace("""// in which it grows taller and thinner and falls back, always with the same amount of fire in it.
""","""// in which it grows taller and thinner and falls back, always with the same amount of fire in it. Two of its flames it has learned to use: they are its arms. They point at the word it reads and go over its head when a line is wrong.
""")
s=s.replace("import { card, LICKS, SPINE } from './flame-paint'","import { ARM, ARMS_AT, card, FRONT_AT, FRONTS, LICKS, SPINE } from './flame-paint'")
a=s.index("  /** brows: more than 0 is down"); b=s.index("const PARTS = Object.keys(CALM)")
s=s[:a]+"""  /** how big the dark middle of the eye is: small when it's frightened, big when it likes something */ pupil: number
  /** brows: more than 0 is down in the middle (it thinks), less than 0 up (it worries). lifted */ brow: number; lift: number
  open: number; smile: number; mouth: number; cheeks: number
  /** its arms, in radians: how far they are up (0 they hang, 1.57 straight out, 3.14 over its head) and how far they are bent at the elbow, more than 0 upwards. How long they are */ arms: number; elbow: number; reach: number
  /** 1: the arm on that side points at what it looks at, and the other hand goes to its chin */ point: number
  /** how far it leans towards what it looks at */ lean: number; shiver: number
}
const CALM: Feel = { tall: 1, wide: 1, beat: 0.075, rate: 1, licks: 0.95, curl: 0.8, cold: 0, shine: 1, eyes: 0.94, big: 1, arc: 0, bend: 0, pupil: 1, brow: -0.05, lift: 0, open: 0, smile: 0.9, mouth: 1, cheeks: 0.25, arms: 0.55, elbow: 0.8, reach: 1, point: 0, lean: 0.25, shiver: 0 }
export const FEEL: Record<Mood, Feel> = {
  calm: CALM,
  work: { ...CALM, tall: 1.08, wide: 0.95, beat: 0.09, rate: 1.15, licks: 1.05, curl: 0.2, eyes: 0.84, brow: 0.42, lift: -0.3, smile: 0.25, mouth: 0.75, cheeks: 0, arms: 0.75, elbow: 2.55, point: 1, lean: 0.85 },
  wide: { ...CALM, tall: 1.32, wide: 0.9, beat: 0.15, rate: 1.4, licks: 1.6, curl: 0, eyes: 1, big: 1.2, pupil: 0.62, lift: 0.9, brow: -0.15, open: 0.85, smile: 0, mouth: 0.6, cheeks: 0, arms: 2.0, elbow: 0.55, reach: 1.05, lean: -0.25 },
  shut: { ...CALM, tall: 0.93, wide: 1.03, beat: 0.045, rate: 0.7, licks: 0.55, curl: 1, eyes: 0, arc: 1, bend: -1, smile: 0.6, mouth: 0.75, arms: 0.3, elbow: 0.35, lean: 0 },
  proud: { ...CALM, tall: 1.22, wide: 1.07, beat: 0.13, rate: 1.2, licks: 1.45, curl: 0.45, shine: 1.02, eyes: 0, arc: 1, bend: 1, lift: 0.45, open: 0.65, smile: 1.3, mouth: 1.3, cheeks: 1, arms: 2.45, elbow: 0.35, reach: 1.12, lean: 0.1 },
  flat: { ...CALM, tall: 0.78, wide: 1.16, beat: 0.03, rate: 0.7, licks: 0.35, curl: 0.35, eyes: 0.5, brow: 0.16, lift: -0.55, smile: -0.15, mouth: 0.95, cheeks: 0, arms: 1.15, elbow: -2.1, reach: 0.95, lean: 0.1 },
  sad: { ...CALM, tall: 0.7, wide: 1, beat: 0.03, rate: 0.6, licks: 0.28, curl: 1.7, cold: 0.16, shine: 0.92, eyes: 0.72, pupil: 1.12, brow: -0.55, lift: 0.05, smile: -1, mouth: 0.8, cheeks: 0, arms: 0.2, elbow: 0.12, reach: 0.85, lean: 0.1 },
  wrong: { ...CALM, tall: 0.6, wide: 1.06, beat: 0.05, rate: 1.6, licks: 0.4, curl: 0.2, cold: 0.95, eyes: 1, big: 1.14, pupil: 0.66, brow: -0.5, lift: 0.5, open: 0.28, smile: -0.7, mouth: 0.62, cheeks: 0, arms: 2.15, elbow: 1.35, reach: 0.95, lean: 0.6, shiver: 1 },
}
"""+s[b:]
s=s.replace("new Set(['tall', 'wide', 'licks', 'curl', 'big', 'lift'])","new Set(['tall', 'wide', 'licks', 'curl', 'big', 'lift', 'arms', 'elbow'])")
# ---- the shape
s=s.replace("STANDS = [0.44, 0.8, 0.99, 0.96, 0.76, 0.54, 0.36, 0.225, 0.11, 0]","STANDS = [0.48, 0.82, 0.98, 0.94, 0.70, 0.45, 0.29, 0.185, 0.095, 0]")
a=s.index("/** the flames that lick out of it:"); b=s.index("const FREE = LICKS - LICK.length")
s=s[:a]+"""/** the flames that lick out of it: which side, where they start, how far out they go first, how long and wide they get, and how many beats one of them lives. No two are alike, or it would look like a crown. The last two spread over the ground from its foot */
const LICK = [{ side: -1, from: 0.27, out: 0.72, long: 0.58, wide: 0.094, every: 0.41, seed: 0.13 }, { side: 1, from: 0.36, out: 0.62, long: 0.46, wide: 0.08, every: 0.53, seed: 0.62 }, { side: 1, from: 0.13, out: 0.95, long: 0.36, wide: 0.066, every: 0.37, seed: 0.35 }, { side: -1, from: 0.52, out: 0.55, long: 0.32, wide: 0.055, every: 0.67, seed: 0.88 }, { side: 1, from: 0.56, out: 0.5, long: 0.26, wide: 0.047, every: 0.79, seed: 0.5 }, { side: -1, from: 0.03, out: 1.2, long: 0.27, wide: 0.056, every: 0.47, seed: 0.27 }, { side: 1, from: 0.02, out: 1.25, long: 0.23, wide: 0.05, every: 0.61, seed: 0.71 }]
/** the small ones in front of its belly: how far beside the middle, how long and wide, how many beats they live. The one in the middle stays under its mouth */
const FRONT = [{ x: -0.66, long: 0.34, wide: 0.062, every: 0.43, seed: 0.4 }, { x: 0.7, long: 0.3, wide: 0.056, every: 0.51, seed: 0.05 }, { x: 0.16, long: 0.15, wide: 0.046, every: 0.63, seed: 0.77 }]
"""+s[b:]
s=s.replace("  private lid = 0; private blinks = 1.4; private torn: Torn[] = []","  private lid = 0; private blinks = 1.4; private torn: Torn[] = []\n  /** each arm: how far it is up, and how far it is bent. They get there a little late and a little too far, as anything on a string of gas would */\n  private arms = [-1, 1].map(side => ({ side, up: new Spring(CALM.arms, 14, 0.4), bend: new Spring(CALM.elbow, 16, 0.5), points: new Spring(0, 18, 0.9) }))")
s=s.replace("const luck","const luck")
s=s.replace("const a = on(l.from + 0.3 * t), out = soft(0, 0.38, t), gone = soft(0.72, 1, t), long = S * l.long * luck * f.licks * out * (1 + 0.5 * fly),","const low = l.from < 0.1, a = on(l.from + (low ? 0.05 : 0.3) * t), out = soft(0, 0.38, t), gone = soft(0.72, 1, t), long = S * l.long * luck * f.licks * out * (1 + 0.5 * fly) * (low ? 1 + 2.4 * Math.max(0, -q) : 1),")
s=s.replace("const d0 = turned(a.d, -side * (0.7 - 0.42 * t) * open)","const d0 = turned(a.d, -side * l.out * (1 - 0.55 * t) * open)")
# ---- fronts, arms, face
a=s.index("    // ---- the face sits where its belly is widest"); b=s.index("    this.bright = 1 + 0.045")
s=s[:a]+"""    // ---- the small ones in front of its belly: they come out at its foot, climb up its side and go out
    if (this.face) {
      const root = on(0.06), across: P = [root.d[1], -root.d[0]]
      for (const [j, l] of FRONT.entries()) {
        const all = this.beats * l.every + l.seed, no = Math.floor(all), t = all - no, luck = 0.7 + 0.5 * chance(no * 2.7 + j * 11), life = Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 0.7, long = S * l.long * luck * life * (0.6 + 0.4 * f.licks), w = S * l.wide * life, s = 0.04 + 0.1 * t, a = on(s), side = Math.sign(l.x)
        const p0: P = [a.p[0] + across[0] * l.x * a.r, a.p[1] + across[1] * l.x * a.r], d0 = turned(a.d, -side * 0.34), d1 = turned(a.d, side * 0.06), d2 = turned(a.d, side * (0.2 + 0.35 * t)), p1: P = [p0[0] + d0[0] * long * 0.38, p0[1] + d0[1] * long * 0.38], p2: P = [p1[0] + d1[0] * long * 0.34, p1[1] + d1[1] * long * 0.34], p3: P = [p2[0] + d2[0] * long * 0.32, p2[1] + d2[1] * long * 0.32]
        n = FRONT_AT + j * 3; put(p0, p1, w * 0.8, w, 0, 0.4); put(p1, p2, w, w * 0.58, 0.4, 0.75); put(p2, p3, w * 0.58, 0, 0.75, 1.1)
      }
      // ---- its arms: they hang on its sides at the height of its mouth. When it squashes they fly up, in the air they trail behind, and their tips always lick up, because they are fire
      const at = on(0.215), across2: P = [at.d[1], -at.d[0]], towards = Math.atan2(Math.abs(lx), -ly), right = lx < -0.12 ? -1 : 1
      for (const [i, arm] of this.arms.entries()) {
        const { side } = arm, to = arm.points.to(side === right ? f.point : 0, dt), flick = Math.sin(TAU * (this.beats * 0.5 + i * 0.37)), k = Math.max(0, fly), up1 = arm.up.to(mix(mix(f.arms, towards, to), 2.75, k), dt) + 0.09 * flick - clamp(q * 2.6, -0.5, 1.3), bend = arm.bend.to(mix(mix(side === right || !f.point ? f.elbow : f.elbow, 0.06, to), 0.25, k), dt) + 0.14 * flick
        const dir = (g: number): P => { const c = -Math.cos(g), z = Math.sin(g) * side; return [at.d[0] * c + across2[0] * z, at.d[1] * c + across2[1] * z] }, L = S * 0.98 * f.reach, r = S * Math.sqrt(f.wide), a0 = dir(up1), a1 = dir(up1 + bend), a2 = dir(up1 + bend * 1.25), lick = mix(0.62, 0.12, to), tip = unit(mix(a2[0], at.d[0], lick), mix(a2[1], at.d[1], lick)), thumb = unit(a2[0] * 0.5 + at.d[0] * 0.9 - across2[0] * side * 0.35, a2[1] * 0.5 + at.d[1] * 0.9 - across2[1] * side * 0.35)
        const p0: P = [at.p[0] + across2[0] * side * at.r * 0.74, at.p[1] + across2[1] * side * at.r * 0.74], p1: P = [p0[0] + a0[0] * L * 0.125, p0[1] + a0[1] * L * 0.125], p2: P = [p1[0] + a1[0] * L * 0.115, p1[1] + a1[1] * L * 0.115], p3: P = [p2[0] + a2[0] * L * 0.05, p2[1] + a2[1] * L * 0.05], long = L * mix(0.115, 0.15, to) * (1 + 0.14 * flick), short = L * mix(0.075, 0.03, to)
        n = ARMS_AT + i * ARM; put(p0, p1, r * 0.034, r * 0.031, 0, 0.35); put(p1, p2, r * 0.031, r * 0.034, 0.35, 0.65); put(p2, p3, r * 0.034, r * 0.043, 0.65, 0.8); put(p3, [p3[0] + tip[0] * long, p3[1] + tip[1] * long], r * 0.041, 0, 0.8, 1.1); put(p2, [p2[0] + thumb[0] * short, p2[1] + thumb[1] * short], r * 0.027, 0, 0.8, 1.1)
      }
    }

"""+s[a:b]+s[b:]
s=s.replace("(u.uMore!.value as Vector4).set(1, 1, clamp(f.cheeks), clamp(f.brows)); (u.uBits!.value as Vector2).set(1 - fly, this.face ? 1 : 0)","(u.uMore!.value as Vector4).set(1, grow, clamp(f.cheeks), clamp(1 + q * 0.7, 0.76, 1.28)); (u.uBits!.value as Vector4).set(1 - fly, this.face ? 1 : 0, f.pupil * (1 + 0.12 * clamp(fly)), 0)")
s=s.replace("import { Group, Vector2, Vector3, type PerspectiveCamera, type Vector4 } from 'three'","import { Group, Vector3, type PerspectiveCamera, type Vector4 } from 'three'")
open(p,'w').write(s)
p='src/world/life/flame-paint.ts'; s=open(p).read()
s=s.replace("uniform vec2 uBits;  // the blue cup at its foot, and 1 if it is somebody: a face, arms and flames in front of its belly (an ember has none of that)","uniform vec4 uBits;  // the blue cup at its foot, 1 if it is somebody: a face, arms and flames in front of its belly (an ember has none of that), how big the dark middle of its eyes is")
s=s.replace("pr = vec2(.128 * narrow, .165) * big;","pr = vec2(.128 * narrow, .165) * big * uBits.z;")
s=s.replace("uBits: { value: new Vector2(1, 1) }","uBits: { value: new Vector4(1, 1, 1, 0) }").replace("Vector2, Vector3, Vector4, ZeroFactor","Vector3, Vector4, ZeroFactor")
open(p,'w').write(s)
