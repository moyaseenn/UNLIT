p='/Users/yaseenmo/Developer/unlit-try/live/houses/src/world/fronts/kit/things.ts'; s=open(p).read()
a="/**\n * The boat of the Sweet Boat, pulled up in the place beside the shop:"
assert s.count(a)==1 and 'export function drawer' not in s
new='''/**
 * The Ferry Office is where things get names, and one of its drawers is open: a brass frame with a slip of paper, on it a name, and in it what belongs to that name, a bear somebody forgot on a ferry.
 * The front of the drawer is wider than its box, as on any chest, a drooping pull with two posts hangs under the frame, and the bear holds on to the edge and looks down into the street.
 */
export function drawer(h: House): void {
  const put = (rule: Rule, S: Parameters<House['put']>[1], name: string, crease = 40): void => void h.put(rule, S, { name, crease }), a = -5.4, b = -3.12, y0 = 3.98, y1 = 5.5, F = 1.06, m = (a + b) / 2, WOOD: Rule = ['#b36d3d planks', { wear: 0.5, lines: 0.6, ink: 1.6 }], EDGE: Rule = ['#8f5230 planks', { wear: 0.45, lines: 0.5, ink: 1.6 }]
  // the box: two sides and a floor that go back into the wall
  for (const x of [a + 0.32, b - 0.42]) put(EDGE, cut([[x, y0 + 0.12], [x + 0.1, y0 + 0.12], [x + 0.1, y1 - 0.12], [x, y1 - 0.12]], 0.1, F, 0.02), 'side'); put(EDGE, cut([[a + 0.32, y0 + 0.12], [b - 0.32, y0 + 0.12], [b - 0.32, y0 + 0.24], [a + 0.32, y0 + 0.24]], 0.1, F, 0.02), 'bottom'); put(['soot plain', { ink: 0 }], cut([[a + 0.4, y0 + 0.24], [b - 0.4, y0 + 0.24], [b - 0.4, y1 - 0.5], [a + 0.4, y1 - 0.5]], 0.3, 0.32, 0), 'dark')
  // the front with a raised border, the corners cut on the slant
  put(WOOD, cut([[a, y0], [b, y0], [b, y1], [a, y1]], F, F + 0.1, 0.03), 'front'); const w = 0.17, q = 0.012, B = (P: V2[]): void => put(EDGE, cut(P, F + 0.09, F + 0.18, 0.035), 'border')
  B([[a, y0], [b, y0], [b - w, y0 + w - q], [a + w, y0 + w - q]]); B([[a + w, y1 - w + q], [b - w, y1 - w + q], [b, y1], [a, y1]]); B([[a, y0 + q], [a + w - q, y0 + w], [a + w - q, y1 - w], [a, y1 - q]]); B([[b - w + q, y0 + w], [b, y0 + q], [b, y1 - q], [b - w + q, y1 - w]])
  // the slip in its frame, with a screw at each end
  const L = y0 + 1.0, z = F + 0.1, W = 0.72, H = 0.27; put(PLATE, all([cut([[m - W, L - H], [m + W, L - H], [m + W - 0.08, L - H + 0.08], [m - W + 0.08, L - H + 0.08]], z, z + 0.07, 0.015), cut([[m - W + 0.08, L + H - 0.08], [m + W - 0.08, L + H - 0.08], [m + W, L + H], [m - W, L + H]], z, z + 0.07, 0.015), cut([[m - W - 0.2, L - H], [m - W + 0.08, L - H], [m - W + 0.08, L + H], [m - W - 0.2, L + H]], z, z + 0.07, 0.015), cut([[m + W - 0.08, L - H], [m + W + 0.2, L - H], [m + W + 0.2, L + H], [m + W - 0.08, L + H]], z, z + 0.07, 0.015)]), 'frame'); put(IRON, all([-1, 1].map(k => bolt([m + k * (W + 0.07), L, z + 0.07], Z, 0.05, 0.035, 8))), 'screw', 60)
  put(['cream plain', { ink: 0.6 }], cut([[m - W + 0.06, L - H + 0.06], [m + W - 0.06, L - H + 0.06], [m + W - 0.06, L + H - 0.06], [m - W + 0.06, L + H - 0.06]], z, z + 0.02, 0), 'slip'); h.then((_, k) => { const p = h.lean([m, L, 0]); k.words(p[0], p[1] - 0.11, z + 0.035, 'bear', 0.42, { mat: 'dark' }) })
  // the pull
  const U = y0 + 0.5; for (const k of [-1, 1]) put(PLATE, bolt([m + k * 0.36, U, F + 0.1], Z, 0.11, 0.05, 14), 'rose', 50), put(GOLD, bolt([m + k * 0.36, U, F + 0.15], Z, 0.06, 0.1, 10), 'post', 60)
  put(GOLD, rod(curve([[m - 0.36, U, F + 0.23], [m - 0.38, U - 0.1, F + 0.25], [m - 0.24, U - 0.23, F + 0.27], [m, U - 0.26, F + 0.275], [m + 0.24, U - 0.23, F + 0.27], [m + 0.38, U - 0.1, F + 0.25], [m + 0.36, U, F + 0.23]], 4), t => 0.045 + 0.025 * Math.sin(t * Math.PI), 8), 'pull', 60)
  // the bear: a round head with a muzzle of lighter cloth, two ears, button eyes, and its two paws over the edge
  const FUR: Rule = ['#96601a weave', { ink: 1.7, lines: 0.7, wear: 0.4 }], PALE: Rule = ['#a8875a weave', { ink: 1.2, lines: 0.5 }], X = m + 0.1, Y = 6.06, D = 0.62, ball = (x: number, y: number, d: number, rx: number, ry: number, rz: number, n = 16): InstanceType<typeof Shape> => moved(lathe(Array.from({ length: 9 }, (_, i): V2 => [Math.max(0.02, Math.sin((i / 8) * Math.PI)), -Math.cos((i / 8) * Math.PI)]), n, 0, 0, 0), ([p, r, v]: V3): V3 => [x + p * rx, y + r * ry, d + v * rz])
  put(FUR, ball(X, Y - 0.85, D - 0.05, 0.52, 0.6, 0.36), 'body', 60); put(FUR, ball(X, Y, D, 0.5, 0.45, 0.4, 20), 'head', 60); for (const k of [-1, 1]) { put(FUR, ball(X + k * 0.4, Y + 0.36, D - 0.02, 0.19, 0.19, 0.1), 'ear', 60); put(PALE, ball(X + k * 0.4, Y + 0.35, D + 0.06, 0.11, 0.11, 0.05, 12), 'inner', 60); put(FUR, ball(X + k * 0.62, y1 + 0.02, F + 0.1, 0.17, 0.2, 0.19), 'paw', 60); put(['soot skin', { ink: 0 }], ball(X + k * 0.19, Y + 0.08, D + 0.36, 0.055, 0.06, 0.04, 10), 'eye', 60) }
  put(PALE, ball(X, Y - 0.13, D + 0.33, 0.22, 0.17, 0.14), 'muzzle', 60); put(['soot skin', { ink: 0 }], ball(X, Y - 0.06, D + 0.46, 0.075, 0.05, 0.04, 10), 'nose', 60)
  // a striped sock hangs out as well, and light comes from the lantern under the ledge
  h.then(n => n.cloth((u, v) => { const t = v * 1.15, o = Math.min(1, t / 0.2), p = h.lean([a + 0.3, y1 + 0.03, 0]); return [p[0] + (u - 0.5) * (0.26 + 0.05 * v) + (v > 0.8 ? (v - 0.8) * 0.5 : 0), p[1] - Math.max(0, t - 0.2), F - 0.14 + 0.34 * o + 0.01] }, { mat: 'bone', mat2: '#a3432e', stripes: 0, nx: 2, ny: 8, long: 1.2, wide: 0.3, sway: 0.25, seed: 7, ink: 1.5 }))
  h.lamp(-4.1, 6.7, 1.3, 2.8)
}

'''
s=s.replace(a,new+a); open(p,'w').write(s)
import re
p='/Users/yaseenmo/Developer/unlit-try/live/houses/src/world/fronts/kit/designs.ts'; s=open(p).read()
i=s.index("  '65-names': {"); j=s.index("\n",i); l=s[i:j]; assert "bay: 'box'" in l; l2=l.replace("bay: 'box'","bay: 'none'").rstrip(); assert l2.endswith('},'); l2=l2[:-2].rstrip()+", special: drawer },"; s=s[:i]+l2+s[j:]
m=re.search(r"import \{([^}]*)\} from './things'",s); s=s.replace(m.group(0),"import {"+m.group(1).rstrip()+", drawer } from './things'"); open(p,'w').write(s)
