// One helper at a time on a file everybody needs, so nobody's piece gets sent back for it.
//   node ~/Developer/unlit/tools/hold.mjs world.ts <your name>         take it (or hear who has it)
//   node ~/Developer/unlit/tools/hold.mjs world.ts <your name> free    give it back, right after your piece is IN
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
const [, , file, who, word] = process.argv, dir = join(homedir(), 'Developer/unlit/.cache/hold'), at = join(dir, file.replace(/\W/g, '_'))
mkdirSync(dir, { recursive: true })
const now = existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : null, old = now ? (Date.now() - now.t) / 60000 : 99
if (word === 'free') { if (now?.who === who) rmSync(at); console.log('free'); process.exit(0) }
if (now && now.who !== who && old < 15) { console.log(`${now.who} has ${file} for ${Math.round(old)} minutes. Do something else first, or put your lines into your own file and hang them in later.`); process.exit(1) }
writeFileSync(at, JSON.stringify({ who, t: Date.now() })); console.log(`yours for 15 minutes: ${file}. git merge main first.`)
