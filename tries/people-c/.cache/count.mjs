import { createServer } from 'vite'
const v = await createServer({ configFile: false, root: process.cwd(), server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' })
const L = async p => v.ssrLoadModule(p)
const { CLOSE, STREET } = await L('/src/world/folk/parts.ts'), { MAT } = await L('/src/world/palette.ts'), { Skin } = await L('/src/world/folk/cage.ts')
const nameOf = Object.fromEntries(Object.entries(MAT).map(([k, i]) => [i, k]))
const who = {}; for (const n of ['nura', 'dov', 'wen', 'tomasz', 'marisol', 'bo']) who[n] = (await L(`/src/world/folk/stars/${n}.ts`))[n]
const only = process.argv[2]?.split(',') ?? Object.keys(who), fine = process.argv[3] === 'street' ? STREET : process.argv[3] ? { ...CLOSE, ...JSON.parse(process.argv[3]) } : CLOSE
for (const k of only) {
  const m = who[k](fine).m, s = m.skin.sink, by = new Map()
  // which part of the body: by height and bone
  const bone = m.skin.bone, W = m.skin.weight, part = b => b <= 2 ? 'trunk' : b <= 5 ? 'head' : b < 34 ? ((b - 6) % 14 >= 7 ? 'hand' : 'arm') : b < 46 ? 'leg' : b < 64 ? 'skirt' : 'free'
  for (let i = 0; i < s.i.length; i += 3) { const a = s.i[i], key = part(bone[a * 8]) + ' ' + nameOf[s.a[a * 4]] + ' ' + s.a[a * 4 + 2] + (s.a[a * 4 + 3] === 14 || s.a[a*4+3] ? ' p' + s.a[a * 4 + 3] : ''); by.set(key, (by.get(key) ?? 0) + 1) }
  const parts = {}; for (const [q, n] of by) { const p = q.split(' ')[0]; parts[p] = (parts[p] ?? 0) + n }
  console.log(k, m.skin.tris, JSON.stringify(parts)); if (process.argv[4]) console.log([...by].sort((a, b) => b[1] - a[1]).slice(0, 26).map(([q, n]) => `${n} ${q}`).join(' | '))
}
await v.close()
