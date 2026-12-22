f='src/world/folk/parts.ts'; s=open(f).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1, a[:80]
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
# hands: fewer triangles from far away
rep("""  const palm = s.sweep(hoops(f, [
    { y: -(o.wrist ?? 0.12) * k, a: 0.026 * k * fat, f: 0.024 * k * fat }, { y: -0.03 * k, a: 0.026 * k * fat, f: 0.022 * k * fat, n: 2.2 }, { y: 0.012 * k, a: 0.034 * k * fat, f: 0.024 * k * fat, n: 2.4 }, { y: 0.045 * k, a: 0.047 * k * fat, f: 0.027 * k * fat, b: 0.024 * k * fat, n: 2.6 },
    { y: 0.078 * k, a: 0.048 * k * fat, f: 0.024 * k * fat, b: 0.023 * k * fat, n: 2.6 }, { y: 0.094 * k, a: 0.038 * k * fat, f: 0.014 * k * fat, b: 0.014 * k * fat, n: 2.4 }, { y: 0.097 * k, a: 0.001, f: 0.001 }], m.fine > 1 ? 2 : 1), { cols: cols(m, 7), hold: wrist })""",
"""  const near = m.fine > 1, palm = s.sweep(hoops(f, ([
    { y: -(o.wrist ?? 0.12) * k, a: 0.026 * k * fat, f: 0.024 * k * fat }, near && { y: -0.03 * k, a: 0.026 * k * fat, f: 0.022 * k * fat, n: 2.2 }, { y: 0.006 * k, a: 0.032 * k * fat, f: 0.024 * k * fat, n: 2.4 }, { y: 0.045 * k, a: 0.047 * k * fat, f: 0.027 * k * fat, b: 0.024 * k * fat, n: 2.6 },
    { y: 0.080 * k, a: 0.048 * k * fat, f: 0.024 * k * fat, b: 0.023 * k * fat, n: 2.6 }, near && { y: 0.094 * k, a: 0.038 * k * fat, f: 0.014 * k * fat, b: 0.014 * k * fat, n: 2.4 }, { y: 0.097 * k, a: 0.001, f: 0.001 }] as (Hoop | false)[]).filter(h => !!h), near ? 2 : 1), { cols: cols(m, 6), hold: wrist })""")
rep("""    s.sweep(strand([{ p: p(0.18), a: r * 1.03 }, { p: p(0.52), a: r * 1.02 }, { p: p(0.86), a: r * 0.96 }, { p: p(1), a: r * 0.62 }, { p: p(1.045), a: 0.0012 }], f.z, m.fine > 1 ? 2 : 1), { cols: cols(m, 5), hold, root: { on: [palm], to: place(f, add(from, way, -r * 1.6)), rows: 1, pull: 0.7 } })""",
"""    s.sweep(strand(near ? [{ p: p(0.18), a: r * 1.03 }, { p: p(0.52), a: r * 1.02 }, { p: p(0.86), a: r * 0.96 }, { p: p(1), a: r * 0.62 }, { p: p(1.045), a: 0.0012 }] : [{ p: p(0.16), a: r * 1.1 }, { p: p(0.54), a: r * 1.1 }, { p: p(0.94), a: r * 0.92 }, { p: p(1.05), a: 0.0012 }], f.z, near ? 2 : 1), { cols: near ? cols(m, 5) : 4, hold, root: { on: [palm], to: place(f, add(from, way, -r * 1.6)), rows: near ? 1 : 0, pull: 0.7 } })""")
# shoes
rep("""    return [h(-0.34, 0.02, 0.3), h(-0.325, 0.62, 0.62), h(-0.22, 0.86, 0.92), h(-0.02, 0.86, 1.0), h(0.20, 0.96, 0.78), h(0.42, toe, 0.70 * lerp(1, toe, 0.7)), h(0.58, toe * 0.86, 0.52 * lerp(1, toe, 0.7)), h(0.655, toe * 0.4, 0.30), h(0.665, 0.02, 0.2)]""",
"""    const all = [h(-0.34, 0.02, 0.3), h(-0.325, 0.62, 0.62), h(-0.22, 0.86, 0.92), h(-0.02, 0.86, 1.0), h(0.20, 0.96, 0.78), h(0.42, toe, 0.70 * lerp(1, toe, 0.7)), h(0.58, toe * 0.86, 0.52 * lerp(1, toe, 0.7)), h(0.655, toe * 0.4, 0.30), h(0.665, 0.02, 0.2)]
    return near ? all : [0, 1, 3, 5, 6, 8].map(i => all[i]!)""")
rep("const f = frame([x, 0, z], way, [0, 1, 0]), hold: Hold = [B.foot + i, 1], sole = 0.022","const f = frame([x, 0, z], way, [0, 1, 0]), hold: Hold = [B.foot + i, 1], sole = 0.022, near = m.fine > 1")
rep("""  const body = s.sweep(hoops(f, prof(0, sole), m.fine > 1 ? 2 : 1), { cols: cols(m, 8), hold, shape: flat(sole * 0.9, 9) })""","""  const body = s.sweep(hoops(f, prof(0, sole), near ? 2 : 1), { cols: near ? cols(m, 8) : 7, hold, shape: flat(sole * 0.9, 9) })""")
rep("""  s.sweep(hoops(f, prof(0.010, 0.0), m.fine > 1 ? 2 : 1), { cols: cols(m, 8), hold, shape: flat(0, sole + 0.004) })""","""  s.sweep(hoops(f, prof(0.010, 0.0), near ? 2 : 1), { cols: near ? cols(m, 8) : 6, hold, shape: flat(0, sole + 0.004) })""")
rep("""    s.sweep(hoops(g, [{ y: H * 0.55, a: r * 0.98, f: r * 1.02, z: 0.004 }, { y: H * 1.1, a: r * 0.96, f: r }, { y: lerp(H, o.shaft, 0.55), a: r * 1.02, f: r * 1.04 }, { y: o.shaft, a: r * 1.14, f: r * 1.16 }], m.fine), { cols: cols(m, 8), hold: h2 })""","""    s.sweep(hoops(g, [{ y: H * 0.55, a: r * 0.98, f: r * 1.02, z: 0.004 }, { y: lerp(H, o.shaft, 0.4), a: r * 0.99, f: r * 1.02 }, { y: o.shaft, a: r * 1.14, f: r * 1.16 }], m.fine), { cols: near ? cols(m, 8) : 7, hold: h2 })""")
rep("""{ y: o.shaft - 0.05, a: r * 0.8, f: r * 0.8 }], m.fine > 1 ? 2 : 1), { cols: cols(m, 8), hold: h2 })""","""{ y: o.shaft - 0.05, a: r * 0.8, f: r * 0.8 }].slice(near ? 0 : 1), near ? 2 : 1), { cols: near ? cols(m, 8) : 7, hold: h2 })""")
# cuffs
rep("""  m.s.sweep(hoops(f, [{ y: y0 + 0.004, a: r0 - t, f: r0 - t, sharp: true }, { y: y0, a: r0, f: r0 }, { y: (y0 + y1) / 2, a: (r0 + r1) / 2 + 0.003, f: (r0 + r1) / 2 + 0.003 }, { y: y1, a: r1, f: r1 }, { y: y1 + 0.004, a: r1 - t * 0.6, f: r1 - t * 0.6 }], m.fine > 1 ? 2 : 1), { cols: n, hold: h })""",
"""  const near = m.fine > 1; m.s.sweep(hoops(f, ([{ y: y0 + 0.004, a: r0 - t, f: r0 - t, sharp: true }, { y: y0, a: r0, f: r0 }, near && { y: (y0 + y1) / 2, a: (r0 + r1) / 2 + 0.003, f: (r0 + r1) / 2 + 0.003 }, { y: y1, a: r1, f: r1 }, near && { y: y1 + 0.004, a: r1 - t * 0.6, f: r1 - t * 0.6 }] as (Hoop | false)[]).filter(q => !!q), near ? 2 : 1), { cols: n, hold: h })""")
rep("""  m.s.sweep(hoops(f, [{ y: y1 + 0.002, a: r1 - t * 0.6, f: r1 - t * 0.6 }, { y: y1 - 0.035, a: r1 * 0.7, f: r1 * 0.7 }, { y: y1 - 0.05, a: 0.02, f: 0.02 }]), { cols: n, hold: h, dim: () => 0 })""",
"""  m.s.sweep(hoops(f, near ? [{ y: y1 + 0.002, a: r1 - t * 0.6, f: r1 - t * 0.6 }, { y: y1 - 0.035, a: r1 * 0.7, f: r1 * 0.7 }, { y: y1 - 0.05, a: 0.02, f: 0.02 }] : [{ y: y1, a: r1 * 0.99, f: r1 * 0.99 }, { y: y1 - 0.04, a: 0.02, f: 0.02 }]), { cols: n, hold: h, dim: () => 0 })""")
# buttons
rep("""  m.s.sweep(hoops(f, [{ y: -0.01, a: r, f: r, sharp: true }, { y: h * 0.6, a: r, f: r }, { y: h, a: r * 0.62, f: r * 0.62 }, { y: h * 1.05, a: 0.001, f: 0.001 }]), { cols: cols(m, o.cols ?? 7), hold: t.hold })""",
"""  m.s.sweep(hoops(f, m.fine > 1 ? [{ y: -0.01, a: r, f: r, sharp: true }, { y: h * 0.6, a: r, f: r }, { y: h, a: r * 0.62, f: r * 0.62 }, { y: h * 1.05, a: 0.001, f: 0.001 }] : [{ y: -0.004, a: r * 1.04, f: r * 1.04 }, { y: h * 0.8, a: r * 0.8, f: r * 0.8 }, { y: h, a: 0.001, f: 0.001 }]), { cols: m.fine > 1 ? cols(m, o.cols ?? 7) : 6, hold: t.hold })""")
rep("""  /** how long the shoes are */
  sole: number""","""  /** how far the chin is below the middle of the head */
  chin: number
  /** how long the shoes are */
  sole: number""")
open(f,'w').write(s)
f='src/world/folk/wardrobe.ts'; s=open(f).read()
# brims
rep("""  const pts: [number, number][] = [[0, 1], [0.55, 1], [0.94, 1], [1, 0], [0.94, -1], [0.55, -1], [0, -1]]""","""  const pts: [number, number][] = m.fine > 1 ? [[0, 1], [0.55, 1], [0.94, 1], [1, 0], [0.94, -1], [0.55, -1], [0, -1]] : [[0, 1], [0.6, 1], [1, 0], [0.6, -1], [0, -1]]""")
rep("""(p, q) => (q === 3 ? sub(p, f.o) : mul(f.y, pts[q]![1]))""","""(p, q) => (pts[q]![1] === 0 ? sub(p, f.o) : mul(f.y, pts[q]![1]))""")
# fringe only from close by, a torn edge from afar
rep("if (o.fringe !== false) {","if (o.fringe !== false && fine > 1) {")
open(f,'w').write(s)
f='src/world/folk/things.ts'; s=open(f).read()
rep("""  s.ink(mat); s.as(21, 0); s.sweep(hoops(g, [{ y: -0.012, a: 0.001, f: 0.001 }, { y: -0.012, a: r * 0.46, f: r * 0.46, sharp: true }, { y: 0.004, a: r * 0.50, f: r * 0.50 }, { y: r * 0.34, a: r * 0.88, f: r * 0.88 }, { y: r * 0.80, a: r * 1.02, f: r * 1.02 }, { y: r * 0.88, a: r * 1.09, f: r * 1.09 }, { y: r * 0.93, a: r * 1.06, f: r * 1.06 }, { y: r * 0.90, a: r * 0.96, f: r * 0.96 }], m.fine > 1 ? 2 : 1), { cols: cols(m, 12), hold })""",
"""  const near = m.fine > 1; s.ink(mat); s.as(21, 0); s.sweep(hoops(g, near ? [{ y: -0.012, a: 0.001, f: 0.001 }, { y: -0.012, a: r * 0.46, f: r * 0.46, sharp: true }, { y: 0.004, a: r * 0.50, f: r * 0.50 }, { y: r * 0.34, a: r * 0.88, f: r * 0.88 }, { y: r * 0.80, a: r * 1.02, f: r * 1.02 }, { y: r * 0.88, a: r * 1.09, f: r * 1.09 }, { y: r * 0.93, a: r * 1.06, f: r * 1.06 }, { y: r * 0.90, a: r * 0.96, f: r * 0.96 }] : [{ y: -0.012, a: r * 0.3, f: r * 0.3 }, { y: 0, a: r * 0.52, f: r * 0.52 }, { y: r * 0.36, a: r * 0.90, f: r * 0.90 }, { y: r * 0.88, a: r * 1.09, f: r * 1.09 }, { y: r * 0.92, a: r * 0.97, f: r * 0.97 }], near ? 2 : 1), { cols: near ? cols(m, 12) : 10, hold })""")
rep("""{ y: r * 1.02, a: 0.001, f: 0.001, x: r * 0.2 }], m.fine > 1 ? 2 : 1), { cols: cols(m, 10), hold })""","""{ y: r * 1.02, a: 0.001, f: 0.001, x: r * 0.2 }].slice(near ? 0 : 1), near ? 2 : 1), { cols: near ? cols(m, 10) : 8, hold })""")
open(f,'w').write(s)
f='src/world/folk/make.ts'; s=open(f).read()
rep("Omit<Sizes, 'shape'>","Omit<Sizes, 'shape' | 'chin'>"); rep("const D = { ...d, shape }","const D = { ...d, shape, chin: d.face }")
rep("(m: Making, list: [y: number, a: number, f: number, b?: number, z?: number][], o: Parameters<typeof head>[2]) => { const F = m.d.face;","(m: Making, list: [y: number, a: number, f: number, b?: number, z?: number][], o: Parameters<typeof head>[2]) => { const F = m.d.face; m.d.chin = -list[0]![0] * F;")
open(f,'w').write(s)
