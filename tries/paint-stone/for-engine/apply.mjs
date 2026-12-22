// Stone for a copy of the renderer:   node ~/Developer/unlit-try/paint-stone/for-engine/apply.mjs ~/Developer/unlit-try/engine
// Looks at every place first. If one is missing nothing is written and it says which. Twice does no harm. Then, in that folder:   node tools/paint/run.ts stone blocks cobble plaster brick edge endStone && node tools/paint/pack.ts 80
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { BURNT, LIME, ROCK } from '../tools/paint/stone.ts'
const to = process.argv[2], from = new URL('../', import.meta.url).pathname; if (!to) { console.error('which folder?'); process.exit(1) }
const S = 'src/render/paint/shaders.ts', P = 'src/world/pieces.ts', C = 'src/render/paint/colours.ts', mine = ['tools/paint/stone.ts']
const places = [
  // the paint along a long edge ends before its own row does, or the next row (and the packing) shows through as a line of dashes
  [S, 'p.r = sat(p.r + (e.r - .5) * 1.1); p.g = max(p.g, e.g); p.b = max(p.b, e.b); p.a = max(p.a * (1. - e.g), e.a);', 'e = mix(e, vec4(.5, 0., 0., 0.), smoothstep(.78, .96, t)); // out before its row ends, or the next row shows through as a line of dashes\n      p.r = sat(p.r + (e.r - .5) * 1.1); p.g = max(p.g, e.g); p.b = max(p.b, e.b); p.a = max(p.a * (1. - e.g), e.a);'],
  // the end of a stone is measured from its upper edge, so a corner can be a real corner. Its fourth mask says where the lines of the long edge stop
  [S, 'vec3 ae = vec3((cell * .625 + a) / 5., (er + clamp(y, 0., 1.)) / vQ.y, vP.w);', "float stone = step(1.5, vQ.w) * step(vQ.w, 2.5), slope = abs(mE.x) + abs(mE.z); // a stone's end is measured from its upper edge: there it is a corner\n      vec3 ae = vec3((cell * .625 + a) / 5., (er + clamp(stone > .5 && slope > 1e-6 ? vEdge.x * vQ.y / 1.25 : y, .002, .998)) / vQ.y, vP.w);"],
  [S, 'p.r = sat(p.r + e.r - .5); p.g = max(p.g, e.g); p.b = max(p.b * (1. - e.g), e.b);', 'p.r = sat(p.r + e.r - .5); p.g = max(p.g * (1. - e.a * stone), e.g); p.b = max(p.b * (1. - e.g), e.b);'],
  // the end face of a hewn stone has a worn upper edge too
  [P, '  const own = Math.abs(Math.sin(seed * 78.2 + 1.7) * 143.7) % 1, busy', "  const crown = name === 'stone' ? Math.max(...S.p.map(q => q[1])) : 0 // the end of a hewn stone has a worn upper edge too\n  const own = Math.abs(Math.sin(seed * 78.2 + 1.7) * 143.7) % 1, busy"],
  [P, 'p.top = Q.top[i]!; p.bot = Q.bot[i]!; p.hold = edge', 'p.top = e && crown ? crown - q[1] : Q.top[i]!; p.bot = Q.bot[i]!; p.hold = edge'],
]
const sixes = { stone: ROCK, cream: LIME, brick: BURNT }
const text = {}, missing = [], read = f => (text[f] ??= readFileSync(join(to, f), 'utf8'))
for (const [f, a, b] of places) { const s = read(f); if (s.includes(b)) continue; if (s.split(a).length !== 2) missing.push(`${f}: ${a.trim().slice(0, 100)}`); else text[f] = s.replace(a, () => b) }
{ let s = read(C); for (const [n, six] of Object.entries(sixes)) { const was = new RegExp(`^  ${n}: \\[[^\\]]*\\],`, 'm'), line = `  ${n}: [${six.map(c => `'${c}'`).join(', ')}],`; if (was.test(s)) s = s.replace(was, line); else missing.push(`${C}: ${n}`) } text[C] = s }
if (missing.length) { console.error('nothing written, these places are gone:\n' + missing.join('\n')); process.exit(1) }
for (const [f, s] of Object.entries(text)) writeFileSync(join(to, f), s)
if (join(to, '.') !== join(from, '.')) for (const f of mine) copyFileSync(join(from, f), join(to, f))
console.log('stone is in: ' + Object.keys(text).join(', ') + ', ' + mine.join(', '))
