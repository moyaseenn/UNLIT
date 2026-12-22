def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:90]); continue
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('src/world/folk/act.ts',[
 ("export type Fist = readonly [number, number, number]\n","/** How far fingers, first finger and thumb are bent round a thing, and where its long end is: 1 above the thumb, -1 below the little finger, 0 neither. */\nexport type Fist = readonly [number, number, number, -1 | 0 | 1]\n/** What one doesn't throw about, however happy one is. */\nconst STEADY: readonly Habit[] = ['book', 'watch', 'jar', 'tray']\n"),
 ("  /** a hand that is closed round something keeps its fingers so whatever it does: how far fingers, first finger and thumb are bent */\n","  /** a hand that is closed round something keeps its fingers so whatever it does */\n"),
 (" | 'offer' | 'lapel' | 'hold'"," | 'offer' | 'lapel' | 'hold' | 'tray'"),
 ("this.lead = fit.busy[1] && !fit.busy[0] ? 0 : fit.busy[0] && !fit.busy[1] ? 1 : rand() < 0.5 ? 0 : 1;","this.lead = this.stuck(1) !== this.stuck(0) ? (this.stuck(1) ? 0 : 1) : fit.busy[1] !== fit.busy[0] ? (fit.busy[1] ? 0 : 1) : rand() < 0.5 ? 0 : 1;"),
 ("  /** The moment of the scene that is on now. */","  /** This hand has its hands full, so to speak. */\n  private stuck(s: Side): boolean { return this.fit.busy[s] && STEADY.includes(this.fit.habit[s]) }\n  /** The moment of the scene that is on now. */"),
 ("    for (const s of [0, 1] as Side[]) { const f = this.fit.full[s]; if (f) { const h = w.hands[s]; h.curl = f[0]; h.first = p === 'point' && h.first < 0.1 ? h.first : f[1]; h.thumb = f[2] } }\n    return mood\n",
  """    const up = p === 'wave' || p === 'cheer' || p === 'startle' || p === 'beckon' || p === 'dance'
    for (const s of [0, 1] as Side[]) {
      const f = this.fit.full[s], h = w.hands[s], g = sgn(s); if (!f) continue
      h.curl = f[0]; h.first = p === 'point' && f[3] !== 1 && h.first < 0.1 ? h.first : f[1]; h.thumb = f[2]
      // a long thing in a raised hand points up and away from the face, so the hand turns its back to the reader
      if (up && f[3] === 1 && h.at.y > this.S(s).y - 0.1 * this.fit.A && !(this.fit.busy[s] && (p === 'wave' || p === 'beckon' || p === 'dance'))) { const long = v(g * 0.62, 0.76, 0.18).normalize(), pn = v(-g * 0.15, 0.05, -1); pn.addScaledVector(long, -pn.dot(long)).normalize(); h.palm.copy(pn); h.dir.crossVectors(long, pn).multiplyScalar(g) }
    }
    return mood
"""),
 ("        const s: Side = f.busy[1] ? 0 : 1, q = sgn(s), tap","        const s: Side = f.busy[1] && !this.stuck(0) ? 0 : 1, q = sgn(s), tap"),
 ("        for (const s of [0, 1] as Side[]) this.reach(w, s, this.beside(s, 0.36)","        for (const s of [0, 1] as Side[]) if (!this.stuck(s)) this.reach(w, s, this.beside(s, 0.36)"),
 ("        for (const s of [0, 1] as Side[]) { this.reach(w, s, 0.32, -0.02 + 0.10 * j,","        for (const s of [0, 1] as Side[]) { if (!this.stuck(s)) this.reach(w, s, 0.32, -0.02 + 0.10 * j,"),
 ("for (const s of [0, 1] as Side[]) if (!f.busy[s]) this.habit(w, s, 'belly', T); return 'asleep'","for (const s of [0, 1] as Side[]) if (!f.busy[s] && !f.full[s]) this.habit(w, s, 'belly', T); return 'asleep'"),
])
sub('src/world/people.ts',[
 ("if (!asleep) { w.look += neck; w.nod += tip }","if (!asleep) {\n      // whatever body and neck do, the reader keeps the face\n      w.look = Math.min(face + far, Math.max(face - far, body + w.look + neck)) - body; w.nod = Math.min(w.nod + tip, 0.40 - w.lean - w.bend)\n    }"),
])
for f,a,b in [('bo','[0.42, 0.40, 0.62]','[0.42, 0.40, 0.62, 0]'),('tomasz','[[0.30, 0.22, 0.05], [0.85, 0.8, 0.85]]','[[0.30, 0.22, 0.05, 0], [0.85, 0.8, 0.85, -1]]'),('marisol','[0.80, 0.78, 0.85]','[0.80, 0.78, 0.85, 1]'),('wen','[0.82, 0.76, 0.8]','[0.82, 0.76, 0.8, 1]'),('nura','[0.78, 0.62, 0.75]','[0.78, 0.62, 0.75, 1]'),('dov','[0.78, 0.72, 0.8]','[0.78, 0.72, 0.8, -1]')]:
    sub(f'src/world/folk/stars/{f}.ts',[(a,b)])
sub('src/world/folk/stars/marisol.ts',[("a = V(-0.345, 0.650, 0.075), e = V(-0.352, 0.375, 0.080)","a = V(-0.225, 0.640, 0.262), e = V(-0.232, 0.365, 0.275)")])
