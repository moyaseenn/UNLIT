// my sheet alone, without waiting for the list of layers: paints it and saves a look at it with a given six
import { writeFileSync } from 'node:fs'
import { Paper } from '../game/tools/paint/recipes.ts'
import { leaves } from '../game/tools/paint/leaves.ts'
import { png } from '../game/tools/paint/png.ts'
const t = performance.now(), p = new Paper(1024, 256, 204.8, 'leaf0', true, false); leaves(p); console.log('painted in', Math.round(performance.now() - t), 'ms')
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), six = (process.argv[3] ?? '#17382f,#4d7f63,#b6cf7e,#c9a050,#0a1410,#6aa6a0').split(',').map(hex), z = 2, o = new Uint8Array(1024 * z * 256 * z * 3)
for (let y = 0; y < 256 * z; y++) for (let x = 0; x < 1024 * z; x++) { const i = Math.floor(y / z) * 1024 + Math.floor(x / z), m = [0, 1, 2, 3].map(c => p.m[i * 4 + c]!); for (let c = 0; c < 3; c++) { let a = m[0]! < .5 ? six[0]![c]! + (six[1]![c]! - six[0]![c]!) * m[0]! * 2 : six[1]![c]! + (six[2]![c]! - six[1]![c]!) * (m[0]! * 2 - 1); a += (six[3]![c]! * (.6 + .8 * m[0]!) - a) * m[2]!; a += (six[4]![c]! - a) * m[1]!; o[(y * 1024 * z + x) * 3 + c] = Math.max(0, Math.min(255, a)) } }
writeFileSync(process.argv[2] ?? '.cache/pl/sheet.png', png(1024 * z, 256 * z, o, 3))
