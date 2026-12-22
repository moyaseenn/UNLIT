p='src/world/life/flame.ts'; s=open(p).read()
s=s.replace("import { ARM, ARMS_AT, card, FRONT_AT, FRONTS, LICKS, SPINE }","import { ARM, ARMS_AT, card, FRONT_AT, LICKS, SPINE }")
s=s.replace("STANDS = [0.48, 0.82, 0.98, 0.94, 0.70, 0.45, 0.29, 0.185, 0.095, 0]","STANDS = [0.30, 0.64, 0.91, 1, 0.82, 0.53, 0.33, 0.2, 0.1, 0]")
# foot licks spread first and rise then
s=s.replace("const d0 = turned(a.d, -side * l.out * (1 - 0.55 * t) * open), d1 = turned(a.d, -side * 0.16 * open)","const d0 = turned(a.d, -side * l.out * (low ? 1 : 1 - 0.55 * t) * open), d1 = turned(a.d, -side * (low ? 0.8 : 0.16) * open)")
s=s.replace("{ side: -1, from: 0.03, out: 1.2, long: 0.27, wide: 0.056, every: 0.47, seed: 0.27 }, { side: 1, from: 0.02, out: 1.25, long: 0.23, wide: 0.05, every: 0.61, seed: 0.71 }]","{ side: -1, from: 0.02, out: 1.25, long: 0.4, wide: 0.07, every: 0.33, seed: 0.27 }, { side: 1, from: 0.03, out: 1.2, long: 0.35, wide: 0.064, every: 0.39, seed: 0.71 }]")
s=s.replace("const FRONT = [{ x: -0.66, long: 0.34, wide: 0.062, every: 0.43, seed: 0.4 }, { x: 0.7, long: 0.3, wide: 0.056, every: 0.51, seed: 0.05 }, { x: 0.16, long: 0.15, wide: 0.046, every: 0.63, seed: 0.77 }]","const FRONT = [{ x: -0.62, long: 0.36, wide: 0.075, every: 0.35, seed: 0.4 }, { x: 0.66, long: 0.31, wide: 0.068, every: 0.41, seed: 0.05 }, { x: 0.12, long: 0.17, wide: 0.06, every: 0.52, seed: 0.77 }]")
s=s.replace("const seat = on(mix(0.255, 0.14, fly))","const seat = on(mix(0.29, 0.14, fly))")
# arms
a=s.index("      const at = on(0.215)"); b=s.index("    }\n\n    // ---- the face sits")
s=s[:a]+"""      const at = on(0.235), beside: P = [at.d[1], -at.d[0]], towards = Math.atan2(Math.abs(lx), -ly), right = lx < -0.12 ? -1 : 1
      for (const [i, arm] of this.arms.entries()) {
        const { side } = arm, to = arm.points.to(side === right ? f.point : 0, dt), flick = Math.sin(TAU * (this.beats * 0.5 + i * 0.37)), k = clamp(fly)
        const lift = arm.up.to(mix(mix(f.arms, towards, to), 2.75, k), dt) + 0.08 * flick - clamp(q * 2.6, -0.5, 1.3), bend = arm.bend.to(mix(mix(f.elbow, 0.05, to), 0.25, k), dt) + 0.12 * flick
        const dir = (g: number): P => { const c = -Math.cos(g), z = Math.sin(g) * side; return [at.d[0] * c + beside[0] * z, at.d[1] * c + beside[1] * z] }, go = (p: P, d: P, l: number): P => [p[0] + d[0] * l, p[1] + d[1] * l], L = S * f.reach, r = S * Math.sqrt(f.wide)
        // shoulder, elbow, wrist, and a hand of three flames. They would rather burn upwards, all but the one that points
        const p0 = go(at.p, beside, side * at.r * 0.8), p1 = go(p0, dir(lift), L * 0.1), p2 = go(p1, dir(lift + bend), L * 0.1), h = lift + bend * 1.2, finger = (turn: number, up: number): P => { const d = dir(h + turn); return unit(mix(d[0], at.d[0], up), mix(d[1], at.d[1], up)) }
        n = ARMS_AT + i * ARM; put(p0, p1, r * 0.05, r * 0.037, 0, 0.4); put(p1, p2, r * 0.037, r * 0.04, 0.4, 0.7)
        put(p2, go(p2, finger(0, mix(0.4, 0.04, to)), L * mix(0.15, 0.185, to) * (1 + 0.12 * flick)), r * 0.042, 0, 0.7, 1.1); put(p2, go(p2, finger(-0.75, mix(0.3, 0.1, to)), L * mix(0.1, 0.055, to)), r * 0.032, 0, 0.7, 1.05); put(p2, go(p2, finger(0.85, 0.35), L * mix(0.105, 0.05, to) * (1 - 0.15 * flick)), r * 0.032, 0, 0.7, 1.05)
      }
"""+s[b:]
s=s.replace("eyes: 0.94, big: 1, arc: 0, bend: 0, pupil: 1, brow: -0.05, lift: 0, open: 0, smile: 0.9, mouth: 1, cheeks: 0.25, arms: 0.55, elbow: 0.8,","eyes: 0.88, big: 1, arc: 0, bend: 0, pupil: 1, brow: -0.1, lift: 0, open: 0, smile: 0.9, mouth: 1, cheeks: 0.25, arms: 0.42, elbow: 0.5,")
open(p,'w').write(s)
p='src/world/life/flame-paint.ts'; s=open(p).read()
s=s.replace("if (l.x < dArm) { dArm = l.x; sArm = l.y; rArm = l.z; } }","if (l.x < dArm) { sArm = l.y; rArm = l.z; } dArm = i == ${ARMS_AT + ARM} ? min(dArm, l.x) : smin(dArm, l.x, S * .022); }")
s=s.replace("vec3 f = mix(ORANGE, GOLD, cov(d + S * .016 + fray * .3)); f = mix(f, LIGHT, cov(d + r * .62 + fray * .3) * .8); c = mix(c, mix(RED, ORANGE, .35), cov(d - S * .010) * grown * .85); c = mix(c, f, a); }","vec3 f = mix(mix(ORANGE, RED, .22), ORANGE, cov(d + S * .009 + fray * .2)); f = mix(f, GOLD, cov(d + r * .46 + fray * .4)); f = mix(f, LIGHT, cov(d + r * .80 + fray * .3)); c = mix(c, f, a); }")
# eyes: bigger middle, a warm thin line under them
s=s.replace("pr = vec2(.128 * narrow, .165) * big * uBits.z;","pr = vec2(.142 * narrow, .186) * big * uBits.z;")
s=s.replace("c = mix(c, DARK, cov((abs(d) - thick) * K) * (1. - uLids.x) * smoothstep(.04, .14, open) * mix(.55, 1., smoothstep(-.3, .3, e.y / ry + (1. - open))));","float above = smoothstep(-.35, .15, e.y / ry + (1. - open)); c = mix(c, mix(RED, DARK, above), cov((abs(d) - thick) * K) * (1. - uLids.x) * smoothstep(.04, .14, open) * mix(.75, 1., above));")
# brows: thin arches
s=s.replace("vec2 b0 = b + vec2(-side * .165, -turn * .15 - .015), b1 = b + vec2(side * .035, .040 + turn * .015), b2 = b + vec2(side * .235, .035 + turn * .13); float brow = min(line(f, b0, b1, .040, .054), line(f, b1, b2, .054, .004)) + wob * .15;","vec2 b0 = b + vec2(-side * .150, -turn * .16 - .020), b1 = b + vec2(side * .025, .040 + turn * .010), b2 = b + vec2(side * .215, .005 + turn * .13); float brow = min(line(f, b0, b1, .024, .038), line(f, b1, b2, .038, .004)) + wob * .15;")
open(p,'w').write(s)
