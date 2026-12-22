p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/green.ts'
s=open(p).read()
old="const a = B.area(border, { bite: o.bite ?? .7, len: 6, soft: .9 }), keep"
assert old in s
new="const n1 = B.noise(14, 60, 3), n2 = B.noise(14, 60, 4), n3 = B.noise(40, 5, 5), d = S.dot, a = border.length ? B.area(border, { bite: o.bite ?? .7, len: 6, soft: .9 }) : (i: number) => { const u = S.u(i), v = S.v(i), m = Math.min((v - f[2]) / d - 5 - n1(i) * 6, (f[3] - v) / d - 1 - n2(i) * 5, (u - f[0]) / d - 4 - n3(i) * 16, (f[1] - u) / d - 5 - n3(i) * 16) + .5; return m < 0 ? 0 : m > 1 ? 1 : m }, keep"
s=s.replace(old,new)
old=s[s.index("    const three = n === 'stave3', { t, m, k } = three ? "):s.index("    m.b([[1375, 872], [1370, 930], [1362, 990]], 12")]
new='''    if (n !== 'stave3') { const { f, t } = board(S, [], { seed: 5 }); t.band('#2ba3a1', f[2], 6, 4, 14, .8).band('#18a3a1', f[3], -3, 14, 4, .7).hairs([PALE, LIGHT], 7, [f[0], f[1] - .2], f[2], [8, 40], { a: .8, w: [1.4, 3] }).hairs(['#0a0807'], 5, [f[0], f[1] - .3], f[2], [10, 44], { a: 1, w: [1.6, 4], long: [30, 90] }); return }
    const { t, m, k } = board(S, [[1351, 855], [1356, 853], [1362, 856], [1364, 862], [1369, 856], [1373, 857], [1376, 864], [1379, 856], [1388, 853], [1392, 856], [1392, 875], [1390, 900], [1386, 925], [1381, 955], [1376, 980], [1369, 1005], [1362, 1032], [1323, 1032], [1327, 1015], [1332, 995], [1337, 970], [1341, 945], [1345, 915], [1349, 885]], { main: '#02c3bf', seed: 3 })
'''
s=s.replace(old,new); open(p,'w').write(s)
