import sys,re
p='/Users/yaseenmo/Developer/unlit-try/live/smooth/src/world/world.ts'
s=open(p).read()
def sub(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{s.count(a)} times: '+a[:110])
    s=s.replace(a,b)
sub("""const ease = (t: number): number => t * t * (3 - 2 * t)
""","""const ease = (t: number): number => t * t * (3 - 2 * t)
/** what the camera did in one picture: its view, where the street's camera was, and how long the picture took */
interface Seen { now: View; spot: Spot; dt: number }
""")
sub("""import { easel as easelOf, shotOf""","""import { Follow, Glide, view, type Spot, type View } from './follow'
import { easel as easelOf, shotOf""")
a=s.index("  private from = pose(); private goal = pose(); readonly now = pose()\n")
b=s.index("  /** draws every so many frames; a test")
s=s[:a]+"""  readonly now = pose()
  /** the camera in the street, and what's still left of the view before (follow.ts) */
  readonly follow = new Follow(s => this.island.strip.smoothY(s)); private glide = new Glide()
  private goal = view(); private stood = view(); private stoodFor: Shot | null = null; private cut = true
  private trail: Seen[] = Array.from({ length: 3 }, () => ({ now: view(), spot: { s: 0, lift: 0, back: 0, near: 0 }, dt: 0 })); private rest: [View, View, View] = [view(), view(), view()]
  private since = 99; private length = 1
"""+s[b:]
sub("""  private walk = { s: 0, lead: 0, lift: 0, liftV: 0, anchor: 0, side: 0, down: 0, back: 0, near: 0 }
  /** Somebody else who belongs in the picture while we walk: metres along the street and metres above the sea. The camera leans over, and steps back if it has to, until both are in it. */
  also: { s: number; y: number } | null = null
""","""  /** Somebody else who belongs in the picture while we walk: metres along the street and metres above the sea. The camera leans over, and steps back if it has to, until both are in it. */
  get also(): { s: number; y: number } | null { return this.follow.also }
  set also(who: { s: number; y: number } | null) { this.follow.also = who }
""")
sub("""  /** 0 to 1: the camera in the street comes closer, because two of them have something to do with each other */
  closer = 0
""","""  /** 0 to 1: the camera in the street comes closer, because two of them have something to do with each other */
  get closer(): number { return this.follow.closer }
  set closer(k: number) { this.follow.closer = k }
""")
a=s.index("  go(shot: Shot, seconds = 0.95): void { copy(this.from, this.now)")
b=s.index("  rig = { dist: 21, up: 5.4, aim: 4.5 }\n")
s=s[:a]+"""  go(shot: Shot, seconds = 0.95): void { this.shot = shot; this.since = 0; this.length = Math.max(0.001, seconds); this.onward(seconds) }
  /** Stand somewhere at once. */
  put(s: number, y = this.island.strip.ground(s)): void { this.body.put(s, y); this.follow.put(this.body); for (const q of this.trail) this.follow.at(1, q.spot); this.since = 99; this.cut = true }

  /** The camera's goal is somewhere else from now on. It goes on as fast as it was, and what's missing runs out in so many seconds. */
  private onward(seconds: number): void {
    this.cut = seconds < 0.02; this.stoodFor = null
    this.trail.forEach((q, k) => { const g = this.seen(this.shot, q.spot, this.rest[k]!); for (let i = 0; i < 7; i++) g[i] = q.now[i]! - g[i]! })
    this.glide.start(this.rest, [this.trail[0]!.dt, this.trail[1]!.dt], seconds)
  }
  private step = (dt: number): void => this.follow.tick(dt, this.body, this.ground)
  private aim(dt: number): void {
    const f = this.follow; f.dist = this.rig.dist; f.aim = this.rig.aim
    if (this.shot.k !== 'walk' && this.stoodFor === this.shot) { // a program's picture can get another size while we look at it. Then the camera goes there, it isn't just there
      const g = this.seen(this.shot, this.trail[0]!.spot, this.goal); let off = 0; for (let i = 0; i < 7; i++) off = Math.max(off, Math.abs(g[i]! - this.stood[i]!)); if (off > 0.01) this.onward(0.6)
    }
    const q = dt > 0 ? this.trail.pop()! : this.trail[0]!; if (dt > 0) { this.trail.unshift(q); q.dt = dt }
    const g = this.seen(this.shot, f.at(this.body.between, q.spot), this.goal), v = q.now
    this.stood.set(g); this.stoodFor = this.shot; v.set(g); if (!this.cut) this.glide.add(dt, v)
    if (this.cut) { this.cut = false; for (const o of this.trail) if (o !== q) { o.now.set(v); Object.assign(o.spot, q.spot); o.dt = dt } }
    this.since += dt
    const n = this.now, c = this.camera; n.eye.set(v[0]!, v[1]!, v[2]!); n.look.set(v[3]!, v[4]!, v[5]!); n.fov = v[6]!
    c.fov = n.fov; c.position.copy(n.eye); c.up.set(0, 1, 0); c.lookAt(n.look); c.updateProjectionMatrix(); c.updateMatrixWorld()
  }
  /** One view as numbers. In the street it depends on where the street's camera is. */
  private seen(shot: Shot, q: Spot, out: View): View {
    if (shot.k === 'walk') {
      const st = this.island.strip, a = st.angleAt(q.s), R = st.radiusAt(q.s), y = st.smoothY(q.s) + q.lift, r = this.rig, near = 1 - 0.34 * q.near, far = R + st.side * (r.dist * near + q.back) * Math.max(1, 1.45 / Math.max(0.6, this.camera.aspect))
      out[0] = far * Math.cos(a); out[1] = y + r.up * near; out[2] = far * Math.sin(a); out[3] = R * Math.cos(a); out[4] = y + r.aim * near; out[5] = R * Math.sin(a); out[6] = 35
    } else if (shot.k === 'stage') { const l = this.lot(shot.lot), v = this.lensOf(shot).view; out.set(this.out(l, ...v.eye), 0); out.set(this.out(l, ...v.look), 3); out[6] = v.fov }
    else { const { eye: e, look: k, fov } = shot.pose; out[0] = e.x; out[1] = e.y; out[2] = e.z; out[3] = k.x; out[4] = k.y; out[5] = k.z; out[6] = fov }
    return out
  }
"""+s[b:]
a=s.index("  private street(s: number, lift: number, out: Pose, back = 0, near = 1): void {\n")
b=s.index("  /** One of the two pictures of a program, as the numbers of the page want it. */")
s=s[:a]+s[b:]
a=s.index("  private stage(i: number, lens: Lens, out: Pose): void {\n")
b=s.index("  /** 0: the sign hangs there. 1: it's just above the close picture.")
s=s[:a]+s[b:]
sub("this.motions = body.move(dt, keys, this.ground)\n","this.motions = body.move(dt, keys, this.ground, this.step)\n")
sub("this.lane += (lane - this.lane) * Math.min(1, dt * 9)","this.lane += (lane - this.lane) * (1 - Math.exp(-9 * dt))")
sub("ink.render(this.scene, cam, this.town, this.walk.s, this.clock)","ink.render(this.scene, cam, this.town, this.trail[0]!.spot.s, this.clock)")
open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/live/smooth/src/world/follow.ts'
s=open(p).read()
sub("""  /** @param base how high the street climbs evenly, for every metre of it @param dist how far away the camera stands @param aim how high above her floor it looks */
  constructor(private base: (s: number) => number, private dist: number, private aim: number) {}
""","""  /** how far away the camera stands, and how high above her floor it looks */
  dist = 21; aim = 4.5
  /** @param base how high the street climbs evenly, for every metre of it */
  constructor(private base: (s: number) => number) {}
""")
open(p,'w').write(s)
print('ok')
