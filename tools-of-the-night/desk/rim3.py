p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/front.ts'
s=open(p).read()
s=s.replace("[-56, -45, -34, -24, -15, -6.4, 2.5, 11.6, 19.7, 27.3, 34.2], 0, 3), RED","[-56, -45, -34, -24, -15, -6.4, 2.5, 11.6, 19.7, 27.3, 34.9], 0, 3), RED").replace("[35.6, 41, 50, 59, 69,","[35.8, 41, 50, 59, 69,")
s=s.replace("[[2.62, .19], [2.75, .185], [2.78, .14], [2.76, -.03], [2.6, -.06]]","[[2.67, .222], [2.758, .22], [2.78, .198], [2.76, -.02], [2.6, -.05]]")
a="'#fc6964', { gloss: .3, ink: .034 })"; assert a in s
s=s.replace(a,"'#fc6964', { gloss: .3, ink: .008 }) // its black border is painted")
open(p,'w').write(s)
p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/red.ts'
s=open(p).read()
s=s.replace("lacquer(S, 0, .3, { seed: 23, top: '#cc4a52', below: '#120204', bite: 1.2 })","lacquer(S, 0, .236, { seed: 23, top: '#cc4a52', below: '#120204', bite: 1.2 })").replace("t.band(WORN, .3, -5, 6, 4,","t.band(WORN, .235, -5, 6, 4,")
# the strip that looks up: dusty, with a paler and uneven outer edge
s=s.replace("const long = (S: Sheet)","""/** the narrow side that looks up: dusty red, paler along its outer edge, never the same width twice */
const edge = (S: Sheet, seed: number) => { const B = bristle(S), n = B.noise(46, 40, seed), h = B.noise(90, 2, seed + 1), V = S.v0; S.wash('#dc3e44', (_u, v) => v < -.004 ? 1 : 0, 0); S.wash('#ee7478', (_u, v, i) => { if (v > -.004) return 0; const x = (v - V) / (0 - V), m = (.28 + n(i) * .5 - x + (h(i) - .5) * .3) * 6; return m < 0 ? 0 : m > 1 ? 1 : m }, 0) }
const long = (S: Sheet)""",1)
s=s.replace("below: '#120204' }); void t\n  // big soft","below: '#120204' }); edge(S, 31); void t\n  // big soft").replace("t.band(DEEP, .54","edge(S, 33); t.band(DEEP, .54")
s=s.replace("[1348, 845, 9], [1344, 850, 9]], K0)\n","[1348, 845, 9], [1344, 850, 9]], K0)\n  k.v([[1353.6, 778, 1], [1354, 790, 1.9], [1354.4, 801, 1]], '#c8601c').v([[1354, 813, 1], [1354.4, 828, 2.5], [1354.6, 846, 2]], '#d8303a')\n")
s=s.replace("[1348, 797, 7], [1341, 800, 4.4]","[1347.6, 797, 7], [1341, 800, 4.4]")
open(p,'w').write(s)
