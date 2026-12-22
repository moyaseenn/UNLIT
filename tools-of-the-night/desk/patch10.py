H='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
r=open(H+'red.ts').read()
i=r.index("  // round the back it is the same lacquer, only nobody looks"); j=r.index("  m.b([[1366, 792], [1400, 794], [1452, 797]], 8, '#f8393d', .8, .7)")
r=r[:i]+"""  // round the back it is the same lacquer, only nobody looks: soft pulls, a few hairs, worn along the edges. It grows out of the part we know, no seam
  const end = far(S, 'right').S.at(840 * 1600 / 1172, 520 * 1600 / 1172)[0], back = (k: number) => (u: number) => { const x = Math.min(1, Math.max(0, (u - end + .7) / .9)); return x * x * (3 - 2 * x) * k }; void u0; void a
  edge(S, 33); t.band(DEEP, .54, -7, 7, 5, back(.6)).band(ROSE, 0, 8, 6, 8, back(.7)).hairs(['#e41a24', '#ff3b40', '#d61822', '#f5444a'], 60, [u0, u1], 0, [8, 54], { a: .42, w: [1.6, 5], long: [70, 260] }).hairs([ROSE, '#a8141a', PALE], 24, [end, u1], 0, [10, 56], { a: .6, w: [1.4, 3], long: [60, 240] }).hairs([WORN, AMBER], 7, [end, u1], .54, [-6, -3], { a: 1, w: [3, 6], long: [40, 120], drift: 0 }).hairs([K0], 7, [end, u1], 0, [2, 6], { a: 1, w: [2, 5], long: [40, 130], drift: .2 })
  // the long part that only her photo `right` shows: calm red, a dark band under the upper edge with two long cracks in it, dark places along the foot, worn orange at both lower ends
  const s = far(S, 'right', keep)
  s.s([[738, 514, 3], [750, 514, 6], [780, 514.6, 7], [812, 514, 6], [832, 512.6, 3]], '#c41522', .9, { blot: .4, len: 20 }).s([[708, 525, 9], [740, 526, 12], [780, 526.6, 11], [820, 524, 12]], '#ff222c', .7, { blot: .6 }).s([[668, 523, 5], [684, 522.6, 6], [700, 523, 3]], '#fb3222', .7, { blot: .5 }).s([[745, 526, 5], [775, 526.6, 6], [800, 526, 4]], '#f8383f', .6, { blot: .5 })
    .s([[698, 535.4, 2.4], [712, 534, 4.6], [728, 534, 5], [744, 535, 3]], '#b4101c', .95, { blot: .35 }).s([[732, 531, 1.6], [752, 531, 2.8], [772, 532, 4], [792, 531.6, 3.4], [806, 529.8, 1.4]], '#bd121e', .9, { blot: .3 }).s([[766, 534.6, 2.4], [782, 535, 5], [796, 534, 2.4]], '#a80d18', .95, { blot: .3 }).s([[828, 530.4, 1.6], [838, 529.8, 3.6], [848, 528.4, 2.6]], '#b8202a', .85, { blot: .4 })
  s.v([[733, 518.4, .6], [748, 519, 2], [766, 519.4, 2.2], [784, 520.4, 1.8], [800, 521, 2.2], [812, 520.8, 1.4], [823, 520, .4]], '#8a0a14', .95, { soft: 1.2 }).v([[756, 516.2, .5], [776, 516.4, 1.4], [798, 516.8, 2], [820, 516.6, 1.8], [834, 515.6, 1.2], [844, 513.6, .4]], '#8c0a14', .9, { soft: 1.2 }).vs([[[700, 528.6, .5], [730, 528.8, 1.3], [760, 528.4, .5]], [[770, 523.6, .5], [800, 524, 1.3], [836, 522, .5]], [[690, 520, .5], [715, 519.6, 1.2], [735, 520, .4]]], ROSE, .5, { soft: 1.4 })
  far(S, 'right', i => k.keep(i)).w([[733, 539.4, 1.4], [748, 538.6, 3], [768, 538.4, 3], [784, 539, 1.4]], '#cf6a34').w([[800, 537.6, 1.2], [814, 536, 3.2], [828, 534.6, 4.2], [841, 532.8, 4.2], [851, 531, 2.4]], '#d0701f').v([[852.6, 511, .8], [853.8, 519, 1.8], [854.2, 528, 1.4]], '#f0808a', .9, { soft: 1 })
    .v([[736, 511.6, .5], [760, 511, 1.5], [790, 510.6, 1.1], [815, 510.4, 1.7], [840, 509, .8]], K0, 1, { soft: .9 })
"""+r[j:]
open(H+'red.ts','w').write(r)
s=open(H+'stone.ts').read()
a="  // a stray end of black that belongs to nothing, over the bench"
assert s.count(a)==1
s=s.replace(a,"""  // the wall's own edge round the window and the door lies behind the arch: whatever shows of it through a gap is dark, like her inside
  S.wash('#0a1d1a', (_u, _v, i) => { const [x, y] = flat(RING, S.world(i)), r = Math.hypot(x - RC[0], y - RC[1]); return S.world(i)[2] > 0 && (r < 1.86 || y < RC[1] && Math.abs(x - RC[0]) < 1.5) ? 1 : 0 }, 0)
"""+a)
open(H+'stone.ts','w').write(s)
