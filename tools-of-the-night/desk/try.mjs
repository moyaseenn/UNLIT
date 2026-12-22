import { registerHooks } from 'node:module'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
registerHooks({ resolve(name, about, next) { if (/^\.{1,2}\//.test(name) && about.parentURL) { const u = new URL(name, about.parentURL); for (const end of ['', '.ts', '/index.ts']) if (/\.\w+$/.test(u.pathname + end) && existsSync(fileURLToPath(u.href + end))) return next(u.href + end, about) } return next(name, about) } })
const t = performance.now(), root = '/Users/yaseenmo/Developer/unlit-try/live/people-a/'
const { CAST } = await import(root + 'dev/cast.ts'); console.log('cast', CAST.length, Math.round(performance.now() - t))
const { paintClothes } = await import(root + 'tools/paint/life/clothes.ts'), { townPaint } = await import(root + 'tools/paint/life/town.ts'), { featuresOf, OWN } = await import(root + 'src/world/life/town/looks.ts'), { wearOf, OWN_WEAR } = await import(root + 'src/world/life/town/wear.ts')
console.log('loaded', Math.round(performance.now() - t)); const p = CAST[0], looks = { ...featuresOf(p.look, p.seed), ...OWN[p.name] }, paint = townPaint(looks, p.colours, p.hat, p.trim), e = paintClothes({ ...wearOf(p.look, p.seed, looks, p.colours), ...OWN_WEAR[p.name] }, paint.face, p.seed), i = e.texture().image; console.log(p.name, i.width, i.height, Math.round(performance.now() - t))
