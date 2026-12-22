def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/render/face.ts',[
 ("    over(o, mix(skinShade, line, .06), skinDark, fill(max(socket, -(q.y - U) * steep), px) * step(open, 1.86 * B) * mix(.26, .82, clamp(open / (1.1 * B), 0., 1.)));\n",
  "    over(o, mix(skinShade, line, .06), skinDark, fill(max(socket, -(q.y - U) * steep), px) * step(open, 1.86 * B) * .27);\n"),
 ("C.x < 2.5 ? vec3(.50, .215, .125)","C.x < 2.5 ? vec3(.38, .155, .105)"),
])
sub('src/world/people.ts',[
 ("head = Math.min(face + 0.72, Math.max(face - 0.72, yaw * (sure ? 0.8 : 1)))","far = sight === 'you' ? 0.72 : 0.5, head = Math.min(face + far, Math.max(face - far, yaw * (sure ? 0.8 : 1)))"),
])
s=open('src/world/people.ts').read()
s=s.replace("const far = sure ? 0.16 : 0.6; this.dart","const jump = sure ? 0.16 : 0.6; this.dart").replace("[(this.rand() * 2 - 1) * far, (this.rand() * 2 - 1.1) * far * 0.45]","[(this.rand() * 2 - 1) * jump, (this.rand() * 2 - 1.1) * jump * 0.45]")
open('src/world/people.ts','w').write(s)
sub('src/world/folk/act.ts',[
 ("'watch' | 'paddle' |","'watch' | 'paddle' | 'pet' | 'bell' |"),
 (" | 'stamp' | 'whistle' |"," | 'stamp' |"),
 ("  /** seat height */\n  seat: number\n","  /** seat height */\n  seat: number\n  /** the top of the head of an animal beside them */\n  pet?: Vector3\n"),
 ("const q = this.on(H - 1.35, s ? 0.95 : 11.05, 0.085); this.put(w, s, { palmAt: q.p.add(v(g * 0.03,","const q = this.on(H - 1.55, s ? 1.5 : 10.5, 0.105); this.put(w, s, { palmAt: q.p.add(v(0,"),
 ("dir: v(-g * 0.72, 0.18, 0.66), palm: v(0, 0.86, -0.50), pole: v(g, -0.8, -0.35), curl: 0.30","dir: v(-g * 0.90, 0.05, 0.42), palm: v(-g * 0.05, 0.74, 0.67), pole: v(g, -0.8, -0.35), curl: 0.30"),
])
s=open('src/world/folk/act.ts').read()
a=s.index("    else if (k === 'whistle')"); b=s.index("    else if (k === 'shoulder')")
s=s[:a]+'''    else if (k === 'bell') { // hangs from the fist, and every now and then somebody has to hear it
      const S = this.S(s), u = t % 8.8, loud = smooth(2.5, 2.8, u) * (1 - smooth(4.1, 4.4, u)), a = loud * 0.55 * Math.sin(t * 15), up = v(g * (0.18 + a), 0.97, 0.12).normalize(), pn = v(-g * 0.8, 0, -0.6); pn.addScaledVector(up, -pn.dot(up)).normalize(); const dir = v(0, 0, 0).crossVectors(up, pn).multiplyScalar(g)
      this.put(w, s, { palmAt: v(g * (Math.max(f.wide, Math.abs(S.x)) + 0.42 * f.A), S.y + lerp(-0.02, 0.16, loud) + 0.02 * loud * Math.abs(Math.sin(t * 15)), S.z + 0.50 * f.A), dir, palm: pn, pole: v(g, -0.8, -0.3), curl: 0.85, first: 0.8, thumb: 0.85 })
    }
    else if (k === 'pet') { // in the pocket, until she looks at it
      if (this.sight !== s || !f.pet) return this.habit(w, s, 'pocket', t)
      const e = Math.sin(t * 3.4); this.put(w, s, { palmAt: f.pet.clone().add(v(g * -0.012, 0.012 + 0.006 * e, -0.012 + 0.03 * e)), dir: v(g * 0.62, -0.45 + 0.12 * e, 0.64), palm: v(g * 0.1, -0.95, -0.25), pole: v(g, 0.3, -0.7), curl: 0.18, first: 0.1, thumb: 0.1 }); w.side += g * 0.24; w.root.y -= 0.045; w.root.x += g * 0.02; w.bend += 0.12
    }
'''+s[b:]
open('src/world/folk/act.ts','w').write(s)
s=open('src/world/folk/props.ts').read()
s=s.replace("side = g.v(0, 0.80, -0.60).sub(g.o)","side = g.v(0, 0.62, 0.78).sub(g.o)")
a=s.index("    // the lid stands open behind it, the crown sticks out in front"); b=s.index("    p.tube([g.p(-R, y, z + 0.02)",a)
s=s[:a]+'''    // the lid leans open on its hinge, the crown sticks out at the side
    const lid = (d: number): V3 => g.p(0, y + R + 0.42 * R - 0.88 * d, z + 0.04 + 0.88 * R + 0.47 * d); dip(p, gold); p.tube([lid(-0.045), lid(-0.044), lid(0.034), lid(0.035)], t => [0.2, 0.94, 0.94, 0.2][Math.round(t * 3)]! * R * g.L, n)
'''+s[b:]
s=s.replace("/** A cord or a chain between two places","""/** A brass bell with a turned handle, hanging from the fist. */
export function bell(m: Maker, s: Side): Grip {
  const g = new Grip(m, s), n = m.fine.seg + 2
  g.draw(p => {
    dip(p, m.thing('wood')); p.tube([g.p(0.62), g.p(0.54), g.p(0.40), g.p(0.0), g.p(-0.50)], t => [0.05, 0.15, 0.12, 0.085, 0.11][Math.round(t * 4)]! * g.L, m.fine.seg)
    dip(p, m.thing('mustard')); p.tube([g.p(-0.48), g.p(-0.56), g.p(-0.72), g.p(-1.05), g.p(-1.36), g.p(-1.52), g.p(-1.58)], t => [0.10, 0.22, 0.31, 0.37, 0.46, 0.60, 0.58][Math.round(t * 6)]! * g.L, n)
    dip(p, m.thing('navy')); p.tube([g.p(-1.575), g.p(-1.59)], 0.50 * g.L, n); dip(p, m.thing('mustard')); p.tube([g.p(-1.50), g.p(-1.62), g.p(-1.74)], t => [0.05, 0.14, 0.04][Math.round(t * 2)]! * g.L, 6)
  })
  return g
}
/** A cord or a chain between two places""")
open('src/world/folk/props.ts','w').write(s)
s=open('src/world/folk/stars/tomasz.ts').read()
a=s.index("  // ---- a whistle in one hand"); b=s.index("  const chains: ChainSpec[]",a)
s=s[:a]+'''  // ---- a bell in one hand, the time in the other, on a chain
  const ringer = bell(m, 1), watch = pocketWatch(m, 0), hole = front.at(2.35, 1.5, 0.02).p.clone(), crown0 = V(...watch.p(-0.57, 0.10, 0.14)), chain = cord(m, hole, crown0, 0.40, 0.0085, m.thing('mustard'), HIPS)
'''+s[b:]
a=s.index("    carry: (r, dt, t) =>"); b=s.index("  }\n}",a)
s=s[:a]+'''    carry: (r, dt, t) => { ringer.ride(r, dt, t); watch.ride(r, dt, t); chain(r, r.place(HIPS, hole, a), r.place(watch.bone, crown0, b)) },
'''+s[b:]
s=s.replace("import { cord, Grip, pocketWatch } from '../props'","import { bell, cord, pocketWatch } from '../props'").replace("habit: ['watch', 'whistle']","habit: ['watch', 'bell']").replace("[0.80, 0.55, 0.85]], mood: 'kind', scene: [['busy', 0, 2.4], ['oh', 'off', 1.4], ['kind', 'you', 2.6], ['proud', 'you', 2.4]]","[0.85, 0.8, 0.85]], mood: 'kind', scene: [['busy', 0, 2.5], ['ah', 'you', 1.9], ['kind', 'you', 2.4], ['proud', 'you', 2.0]]")
open('src/world/folk/stars/tomasz.ts','w').write(s)
sub('src/world/folk/stars/nura.ts',[
 ("{ z: 0.22, w: 0.90, t: 0.64, b: 1.02 }","{ z: 0.22, w: 0.90, t: 0.64, b: 0.97 }"),
 ("r.p[k]!.z += 0.08 * slack * d;","r.p[k]!.z += (0.05 + 0.10 * slack) * d;"),
 ("rope(r, 0, 4, a, mid, lerp(0.02, 0.34, held)); rope(r, 4, 8, mid, b, lerp(0.02, 0.36, held))","rope(r, 0, 4, a, mid, lerp(0.02, 0.50, held)); rope(r, 4, 8, mid, b, lerp(0.02, 0.52, held))"),
])
sub('src/world/folk/stars/wen.ts',[
 ("habit: ['pocket', 'paddle']","habit: ['pet', 'paddle'], pet: V(-0.36, 0.425, 0.165)"),
])
