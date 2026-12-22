import re
f='src/world/folk/act.ts'; s=open(f).read()
def sub(a,b,n=1):
    global s
    if a not in s: print('MISSING:',a[:100]); return
    s=s.replace(a,b,n)
sub("""  /** seat height */
  seat: number
""","""  /** seat height */
  seat: number
  /** how they stand when nobody asks for anything */
  stance?: Stance
  /** what this person does in a pose in their own way */
  own?: Partial<Record<Pose, (a: Act, w: Want, T: number, t: number) => MoodName>>
""")
sub("export interface Fit {","""/** The way somebody stands, before they do anything: it tells who they are from across the street. */
export interface Stance {
  /** leans back (below zero) or forward, from the hips and with the chest, and carries the chin high or low */
  lean?: number; bend?: number; nod?: number
  /** feet: how far apart, how much they turn out */
  wide?: number; out?: number
  /** how much of the weight goes on one leg, how much the knees give */
  sway?: number; knees?: number
}
export interface Fit {""")
# contrapposto
a=s.index("    const k = this.weight, d = drift(t, 5) * 0.12"); b=s.index("  private walk(w: Want")
s=s[:a]+"""    const o = f.stance ?? {}, k = this.weight + drift(t, 5) * 0.12, S = k * (o.sway ?? 1)
    // the hip over the standing leg goes out and up, the shoulders lean the other way, the head comes back: one soft S
    w.root.set(S * 0.062, -0.016 - 0.012 * Math.abs(S) - (o.knees ?? 0), 0); w.roll = S * 0.085; w.side = -S * 0.185; w.tilt = S * 0.085 + 0.03 * drift(t, 6)
    w.turn = -S * 0.10 + 0.02 * drift(t, 9); w.twist = S * 0.17 + 0.02 * drift(t, 7); w.lean = o.lean ?? 0; w.bend = (o.bend ?? 0) + 0.015 * drift(t, 2)
    w.nod = (o.nod ?? 0) + 0.03 * drift(t, 3); w.look = 0.05 * drift(t, 4); w.shrug[0] = w.shrug[1] = 0
    for (const s of [0, 1] as Side[]) {
      const g = sgn(s), A = f.rig.rest[leg(s, FOOT)]!, on = Math.max(0, S * g), free = Math.max(0, -S * g), ft = w.feet[s]
      ft.at.copy(A); ft.at.x = A.x * (o.wide ?? 1) + g * (0.012 + 0.045 * free - 0.02 * on); ft.at.z += 0.075 * free; ft.yaw = g * ((o.out ?? 0.28) + 0.34 * free); ft.pitch = 0; ft.toe = 0; ft.pole = g * (0.1 + 0.25 * free)
    }
  }
"""+s[b:]
open(f,'w').write(s)
