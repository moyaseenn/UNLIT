import re
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/coat.ts'
s=open(p).read()
s=s.replace("h = B.noise(o.long ?? 120, 1.7, k + 1), w = B.noise(70, 14, k + 2), hair = o.hair ?? .5, warp = o.warp ?? .5","h = B.noise(o.long ?? 48, 2.6, k + 1), w = B.noise(38, 12, k + 2), hair = o.hair ?? .4, warp = o.warp ?? .8")
s=s.replace("for (let k = 0; k < n; k++) { const a = r.f(u[0], u[1]), l = r.f(l0, l1) * D, t = r(), at = (x: number): V2 => [x, from + D * (say(v[0], x) + (say(v[1], x) - say(v[0], x)) * t)], w = r.f(w0, w1);",
"// no hair runs quite along the edge: each one drifts a little across\n    for (let k = 0; k < n; k++) { const a = r.f(u[0], u[1]), l = r.f(l0, l1) * D, t0 = r(), drift = r.s(o.drift ?? .3), at = (x: number): V2 => { const t = cl(t0 + drift * ((x - a) / l - .5)); return [x, from + D * (say(v[0], x) + (say(v[1], x) - say(v[0], x)) * t)] }, w = r.f(w0, w1);")
s=s.replace("o: { w?: [number, number]; long?: [number, number]; a?: number } = {}) {","o: { w?: [number, number]; long?: [number, number]; a?: number; drift?: number } = {}) {")
open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/house.ts'
s=open(p).read()
old="mix(-.03, .042, clamp((a - 46) / 16))"; assert old in s
s=s.replace(old,"mix(.012, .042, clamp((a - 12) / 50))"); open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/front.ts'
s=open(p).read()
s=s.replace("[['1', 302, 847, .068], ['2', 323, 914, .092], ['3', 637, 853, .078], ['4', 628, 925, .118]]","[['1', 302, 847, .08], ['2', 323, 914, .1], ['3', 637, 853, .088], ['4', 628, 925, .124]]"); open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/green.ts'
s=open(p).read()
old=s[s.index("  const n1 = B.noise(9, 40, 3)"):s.index("  const on = new Float32Array(S.tri.length)")]
new='''  // its two torn ends, as they are seen
  const feet = B.area([[[262, 800], [326, 800], [321, 806], [324, 820], [331, 836], [337, 853], [333, 864], [328, 863], [325, 861], [323, 867], [318, 873], [312, 878], [308, 873], [305, 869], [305, 874], [302, 876], [298, 872], [294, 863], [289, 852], [284, 840], [279, 824], [268, 800]], [[626, 800], [690, 800], [678, 808], [673, 820], [668, 833], [663, 844], [658, 856], [651, 870], [645, 880], [640, 886], [631, 885], [631, 874], [632, 866], [627, 862], [622, 860], [617, 862], [616, 850], [619, 838], [624, 820]]], { bite: 1, len: 5, soft: 1 }), uL = S.at(300, 812)[0], uR = S.at(652, 812)[0]
  const n1 = B.noise(16, 60, 3), n2 = B.noise(16, 60, 4), n3 = B.noise(3.5, 60, 5)
  const coat = (i: number) => { const u = S.u(i), v = S.v(i); if (v < 0 || v > W) return 0; if (u < uL || u > uR) return feet(i); const a = (v / d - oA(u) - (n1(i) - .5) * 5 - (n3(i) - .5) * 1.8) / 1.2, b = ((W - v) / d - iA(u) - (n2(i) - .5) * 5 - (n3(i) - .5) * 1.8) / 1.2, m = Math.min(a, b) + .5; return m < 0 ? 0 : m > 1 ? 1 : m }
'''
s=s.replace(old,new)
# broad brush pulls over the computed band so that it is not a record groove
old="  // dark smears where the arch meets the sign"
new='''  const by = new Marks(S, keep); by.b([[404, 566], [386, 576], [364, 591], [346, 608], [328, 628]], 13, T.pale, .7, [.7, .25], { to: '#7ae6ec' }).b([[336, 616], [318, 636], [304, 660], [294, 684]], 12, '#5ce0e6', .7, [.7, .3], { to: '#86ecf1' }).b([[292, 676], [282, 706], [276, 740], [275, 770]], 13, '#62e2e8', .65, [.8, .3], { to: '#44d4da' }).b([[286, 730], [282, 764], [284, 798], [292, 830]], 14, '#4fdbe2', .6, .8, { to: '#7ae6ec' }).b([[279, 800], [287, 828], [297, 852]], 10, '#74e6ec', .6, .7, { to: '#48d6dc' }).b([[298, 808], [303, 830], [308, 848]], 7, '#3fd2d8', .6, .8)
    .b([[606, 600], [626, 624], [644, 650], [658, 678]], 12, '#3ccfd5', .6, .8, { to: '#66e2e8' }).b([[640, 652], [655, 680], [664, 712], [669, 744]], 13, '#5cdfe6', .75, [.8, .5], { to: '#88ecf2' }).b([[656, 690], [664, 722], [668, 756], [666, 786]], 10, '#86ecf1', .7, .7, { to: '#4cd8de' }).b([[668, 742], [669, 772], [662, 802], [650, 832]], 14, '#3bced4', .6, .9, { to: '#52dbe1' }).b([[656, 826], [646, 850], [638, 872]], 12, '#36ccd2', .6, .8).b([[300, 700], [296, 740], [299, 780]], 16, '#0fc0c0', .5, .9).b([[640, 700], [648, 740], [644, 790]], 14, '#0dbdbc', .5, .9)
  // dark smears where the arch meets the sign'''
s=s.replace(old,new)
s=s.replace("t.hairs([T.white, '#6fe4ea', '#2cc7cd', '#6fe4ea'], 44,","t.hairs([T.white, '#6fe4ea', '#2cc7cd', '#6fe4ea'], 20,").replace("t.hairs([T.white, '#6fe4ea', '#22c0c6', '#5fe0e4'], 40,","").replace(".hairs([T.white, '#6fe4ea', '#22c0c6', '#5fe0e4'], 40,",".hairs([T.white, '#6fe4ea', '#22c0c6', '#5fe0e4'], 20,")
open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/brush.ts'
s=open(p).read()
s=s.replace("this.B.at(p, swell(w, o, [.05, .12], .45), shade(c, 1 - .035 - .03 * big), shade(c, 1 + .035 + .03 * big),","this.B.at(p, swell(w, o, [.05, .12], .45), o.to ? c : shade(c, 1 - .035 - .03 * big), o.to ?? shade(c, 1 + .035 + .03 * big),")
s=s.replace("soft: .8, wob: .6, wobLen: 26, swell: .25, swellLen: 22,","soft: .8, wob: .8, wobLen: 22, swell: .5, swellLen: 13,")
open(p,'w').write(s)
