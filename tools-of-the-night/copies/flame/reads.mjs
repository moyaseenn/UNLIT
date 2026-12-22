import { stripTypeScriptTypes } from 'node:module'
import { readFileSync } from 'node:fs'
let bad = 0
for (const f of process.argv.slice(2)) try { stripTypeScriptTypes(readFileSync(f, 'utf8'), { mode: 'transform' }) } catch (e) { try { stripTypeScriptTypes(readFileSync(f, 'utf8')) } catch (e2) { bad++; console.log(f, e2.message.slice(0, 200)) } }
console.log(process.argv.length - 2, 'files,', bad, 'that cannot be read')
