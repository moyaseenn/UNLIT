p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/brush.ts'
s=open(p).read()
s=s.replace("import { Bristle } from './bristle.ts'\n","import { Bristle } from './bristle.ts'\nimport { views } from './views.ts'\n",1)
old="\n/** the whole paper as a face */"
new='''
/** The marks of one place, seen from another side. `far(S, 'left', keep)`: every place and every width is written in the dots of her live
 *  picture of that name (docs/pictures/teapot-live, 1172 x 937), and lands on the paper through that picture's camera (views.ts). */
class Far extends Marks {
  z = 1600 / 1172
  private p(l: P): P { return l.map(q => q.map(x => x * this.z)) }
  override b(p: P, w: number, c: string | Col, a = 1, soft: number | [number, number] = 0, o: StrokeOpt = {}) { return super.b(this.p(p), w * this.z, c, a, soft, o) }
  override v(p: P, c: string | Col, a = 1, o: { edge?: number; edgeLen?: number; soft?: number; dull?: number; dark?: number } = {}) { return super.v(this.p(p), c, a, o) }
  override l(p: P, w: number, c: string | Col = '#050303', o: StrokeOpt = {}) { return super.l(this.p(p), w * this.z, c, o) }
  override x(p: P, w: number, light?: string, side: 1 | -1 = 1, c: string | Col = '#050303') { return super.x(this.p(p), w * this.z, light, side, c) }
  override f(p: P, c: string | Col, a = 1, o: { rough?: number; soft?: number; dull?: number } = {}) { return super.f(this.p(p), c, a, o) }
}
/** the paper as it is seen from there: its own places, its own size of a dot */
export const seenFrom = (S: Sheet, view: string): Sheet => { const cam = views[view], L = Object.create(S) as Sheet; L.cam = cam; const t = S.p.S.p, m = t.reduce((a, q) => [a[0] + q[0] / t.length, a[1] + q[1] / t.length, a[2] + q[2] / t.length] as V3, [0, 0, 0] as V3); L.dot = cam.pic(m)[2] / cam.f; return L }
export const far = (S: Sheet, view: string, keep?: Keep): Marks => new Far(seenFrom(S, view), keep)

/** the whole paper as a face */'''
assert old in s; s=s.replace(old,new,1); open(p,'w').write(s)
