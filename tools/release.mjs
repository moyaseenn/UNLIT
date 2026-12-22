// Makes the folder Mo and their sister play from: play/UNLIT.html, checked, the same file for both laptops.
// dist/UNLIT.html changes every few minutes while we build, this one only when somebody runs this:
//   node tools/release.mjs
// It takes the packed game, opens a place on every island and lights a first floor (tools/opens.mjs), opens the
// saves of every older day with it (tests/play/old, when they're there), and only then puts it into play/.
// The last two versions stay in play/older, in case somebody wants to go back.
import { copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('..', import.meta.url)), at = f => root + f
const run = (what, ...args) => { console.log(`${what} …`); execFileSync(process.execPath, args, { cwd: root, stdio: 'inherit', timeout: 900e3 }) }

mkdirSync(at('.cache/release'), { recursive: true }); mkdirSync(at('play/older'), { recursive: true })
const fresh = at('.cache/release/UNLIT.html')
copyFileSync(at('dist/UNLIT.html'), fresh)
run('opens every island', 'tools/opens.mjs', `file://${fresh}`, '.cache/release/pictures', '--all')
if (existsSync(at('tools/watch/old-saves.mjs'))) run('opens every old save', 'tools/watch/old-saves.mjs', `file://${fresh}`)
else console.log('NOT CHECKED: old saves (tools/watch/old-saves.mjs is not there yet)')

const stamp = t => new Date(t).toLocaleString('sv', { timeZone: 'America/Chicago' }).slice(0, 16).replace(':', '.')
const now = at('play/UNLIT.html')
if (existsSync(now)) renameSync(now, at(`play/older/UNLIT ${stamp(statSync(now).mtimeMs)}.html`))
copyFileSync(fresh, now)
const older = readdirSync(at('play/older')).filter(f => f.endsWith('.html')).sort().reverse()
for (const f of older.slice(2)) rmSync(at(`play/older/${f}`))
if (existsSync(at('docs/how-we-play.html'))) copyFileSync(at('docs/how-we-play.html'), at('play/How we play.html'))
writeFileSync(at('play/which one is this.txt'), `UNLIT, made ${stamp(Date.now())} (${execFileSync('git', ['log', '-1', '--format=%h'], { cwd: root }).toString().trim()}).\nBoth laptops need the same file to play together.\n`)
console.log(`play/UNLIT.html is new, ${(statSync(now).size / 1e6).toFixed(0)} MB`)
