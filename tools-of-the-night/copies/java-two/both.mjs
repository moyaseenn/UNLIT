// node .cache/both.mjs street 66-a:floor1 --film=20 … -- walk 66-b 66-c --only=…   my tools one after the other in one browser
import { done } from './one.mjs'
globalThis.KEEP = true
const jobs = process.argv.slice(2).join('\n').split('\n--\n').map(j => j.split('\n'))
let n = 0
for (const [tool, ...args] of jobs) { process.argv = [process.argv[0], tool, ...args]; try { await import(`./${tool}.mjs?${n++}`) } catch (e) { console.log(tool, 'broke', String(e).slice(0, 300)) } console.log('---', tool, 'through') }
globalThis.KEEP = false
await done()
