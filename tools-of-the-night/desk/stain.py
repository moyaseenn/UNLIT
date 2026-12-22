p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/bristle.ts'
s=open(p).read()
old="  // ---------------------------------------------------------------- patches\n"
new='''  /** a soft stain: strongest along its way, gone at the half width told there, its border eaten by clouds of `len` dots. Nothing on it has an edge.
   *  blot: how much the clouds eat (0..1), flat: how far out it stays full */
  stainAt(p: Pts, half: number | number[], c: C, o: { a?: number; blot?: number; len?: number; flat?: number; seed?: number; keep?: Keep; mode?: Pull['mode'] } = {}): this {
    const top = typeof half === 'number' ? half : Math.max(...half), blot = o.blot ?? .5, R = top * (1 + blot * .6) + 1.5, L = this.collect(flow(p), half, 1, true, 1, R, R), n = this.count; if (!n) return this
    const { c: cv } = this.S, A = C3(c), K = this.keep, K2 = o.keep, al = o.a ?? 1, il = 1 / (o.len ?? Math.max(9, top * .7)), flat = o.flat ?? .1, seed = (o.seed ?? 0) * 7 + this.seed + 71, X = this.X!, Y = this.Y!, dark = o.mode === 'dark'
    for (let q = 0; q < n; q++) { const s = GS[q], over = s < 0 ? -s : s > L ? s - L : 0, d = over ? Math.hypot(GD[q], over) : Math.abs(GD[q]), i = GI[q], x = d / (GW[q] + .01) + (fb3(X[i] * il, Y[i] * il, seed) - .5) * 1.5 * blot; let m = 1 - sst(flat, 1, x); if (m <= 0) continue; m *= al; if (K) m *= K(i); if (K2) m *= K2(i); if (m <= 0) continue; const y = i * 3; for (let k = 0; k < 3; k++) cv[y + k] += ((dark ? A[k] * cv[y + k] : A[k]) - cv[y + k]) * m }
    return this }

  // ---------------------------------------------------------------- patches
'''
assert s.count(old)==1; s=s.replace(old,new); open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/brush.ts'
s=open(p).read()
old="  /** several of them in one colour */\n"
new='''  /** a soft stain, its width told at every place: [x, y, w]. Damp, soot, shade under something, a lighter place in the middle of a wall */
  s(p: P, c: string | Col, a = 1, o: { blot?: number; len?: number; flat?: number } = {}) { this.n++; const q = p.length > 1 ? p : [p[0], [p[0][0] + .5, p[0][1] + .5, p[0][2]]], L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const T = L[q.length - 1] || 1
    const w = Array.from({ length: 17 }, (_, k) => { const x = T * k / 16; let i = 0; while (i < q.length - 2 && L[i + 1] < x) i++; const t = (x - L[i]) / (L[i + 1] - L[i] || 1); return (q[i][2] + (q[i + 1][2] - q[i][2]) * t) / 2 }); this.B.stainAt(q.map(r => [r[0], r[1]]), w, c, { a, ...o, keep: this.keep, seed: this.n }); return this }
  /** several of them in one colour */
'''
assert s.count(old)==1; s=s.replace(old,new)
old="  override l(p: P, w: number, c: string | Col = '#050303'"
new="  override s(p: P, c: string | Col, a = 1, o: { blot?: number; len?: number; flat?: number } = {}) { return super.s(this.p(p), c, a, { ...o, len: o.len ? o.len * this.z : undefined }) }\n"+old
assert s.count(old)==1; s=s.replace(old,new); s=s.replace("  return this }\n}\n\n\n/** The marks of one place, seen","  return this }\n}\n\n/** The marks of one place, seen"); open(p,'w').write(s)
