// Packs a building's own sheet for the game:  node tools/paint/own.ts tower ../tower/tower/sheet/tower-sheet.png      -> src/render/paint/own/tower.webp, 60 KB at most
// The picture is 1024 x 512 with a see-through ground. How it was painted is the building's own business.
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync } from 'node:fs'
const [name, from] = process.argv.slice(2), dir = new URL('../../src/render/paint/own/', import.meta.url).pathname; if (!name || !from) throw new Error('which building, and which picture?')
mkdirSync(dir, { recursive: true }); let q = 90; for (; q > 40; q -= 4) { execFileSync('cwebp', ['-quiet', '-q', String(q), '-alpha_q', '80', '-m', '6', '-sharpness', '0', from, '-o', `${dir}${name}.webp`]); if (statSync(`${dir}${name}.webp`).size <= 60000) break }
console.log(`${name}: ${(statSync(`${dir}${name}.webp`).size / 1000).toFixed(1)} KB at quality ${q}`)
