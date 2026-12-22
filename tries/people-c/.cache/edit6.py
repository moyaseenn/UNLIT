def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/world/folk/act.ts',[
 ("          if (!f.busy[s]) { const K = v(A.x + q * 0.02, y + 0.10, th * 0.72), h = w.hands[s];",
  """          const held = f.full[s]
          if (held && !f.busy[s]) { // what a hand holds stands on the knee
            const up = v(q * 0.12, 0.98, 0.14).normalize(), pn = v(-q * 0.8, 0, -0.6); pn.addScaledVector(up, -pn.dot(up)).normalize(); const dir = v(0, 0, 0).crossVectors(up, pn).multiplyScalar(q)
            this.put(w, s, { palmAt: v(A.x + q * 0.07, y + (held[3] < 0 ? 0.30 : 0.20), th * 0.80), dir, palm: pn, pole: v(q, -0.3, -0.6), curl: held[0], free: 1 })
          }
          else if (!f.busy[s]) { const K = v(A.x + q * 0.02, y + 0.10, th * 0.72), h = w.hands[s];"""),
 ("[0.05, 0.0, 1], -0.04, { pole: [0.9, -0.9, -0.4], thumb: -0.35 }); w.feet[s].at.y += hop;","[0.05, 0.0, 1], -0.04, { pole: [0.9, -0.9, -0.4], thumb: -0.35 }); else w.hands[s].at.y -= 0.05; w.feet[s].at.y += hop;"),
])
sub('src/world/folk/stars/dov.ts',[("z: -0.02, mid: 0.64, hem: 0.31, room: 0.078","z: -0.02, mid: 0.555, hem: 0.31, room: 0.070")])
