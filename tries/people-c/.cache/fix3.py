def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:110]); continue
        s=s.replace(a,b,1)
    open(f,'w').write(s)
sub('src/world/folk/act.ts',[
("for (const s of [0, 1] as Side[]) { if (f.busy[s]) continue; const q = sgn(s), a = this.on(f.torso.hole + 0.55, s ? 10.15 : 1.85, s === L ? 0.058 : 0.034); this.put(w, s, { palmAt: a.p, dir: v(-q * 0.86, 0.34, -0.28), palm: a.n.clone().negate(), pole: v(q * 0.7, -1, 0.35), curl: 0.18, thumb: 0.05 }) }",
 "for (const s of [0, 1] as Side[]) { if (f.busy[s]) continue; const q = sgn(s), rub = 0.05 * Math.sin(T * 9 + s * 2), a = this.on(f.torso.hole - (s === L ? 0.35 : 0.75) + rub, s ? 10.65 : 1.35, s === L ? 0.085 : 0.045); this.put(w, s, { palmAt: a.p, dir: v(-q * 0.93, 0.20, -0.10), palm: a.n.clone().negate(), pole: v(q * 1, -0.75, -0.25), curl: 0.22, thumb: 0.05 }) }"),
("dir: v(-g * 0.45, 0.86, -0.1), palm: v(-g * 0.35, 0.25, -0.9), pole: v(g * 0.8, -1, 0.1), curl: 0.62, first: 0.18","dir: v(-g * 0.45, 0.86, -0.1), palm: v(-g * 0.35, 0.25, -0.9), pole: v(g * 1, -0.9, -0.25), curl: 0.62, first: 0.18"),
("this.reach(w, s, this.beside(s, 0.40) + 0.16 + 0.16 * e * k, 0.80 - 0.05 * Math.abs(e), 0.16,","this.reach(w, s, this.beside(s, 0.40) + 0.26 + 0.14 * e * k, 0.74 - 0.05 * Math.abs(e), 0.20,"),
])
sub('src/world/people.ts',[("if (this.pose === 'think' || (!full && this.pose === 'cold') ||","if ((this.pose === 'think' && s === this.act.lead) || (!full && this.pose === 'cold') ||")])
