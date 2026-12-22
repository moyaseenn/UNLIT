// the comparison of old-saves.mjs on its own: every old save against its own rows has to lose nothing, and one missing row has to be found
import { readFileSync, readdirSync } from 'node:fs'
import { today } from '../src/play/moved.ts'
const src = readFileSync('tools/watch/old-saves.mjs', 'utf8'), take = (from, to) => src.slice(src.indexOf(from), src.indexOf(to))
const code = take('const STEPS =', '/** The same, whatever') + take('/** Two rows as one', '// A small page from the disk')
const { joined, lost, body } = new Function('today', code + 'return { joined, lost, body }')(today)
for (const f of readdirSync('tests/play/old').filter(f => f.endsWith('.json'))) {
  const old = JSON.parse(readFileSync('tests/play/old/' + f, 'utf8')), keys = Object.keys(old.rows)
  const check = rows => { const all = Object.values(rows).map(body).reduce(joined, {}); return keys.flatMap(k => lost(body(old.rows[k]), all).filter(p => !/\/(last|stand|time|missed)\b/.test(p))) }
  const less = { ...old.rows }; delete less[keys.at(-1)]
  console.log(f, '| all rows there:', check(old.rows).length, 'lost | one row taken away:', check(less).length, 'lost', check(less)[0] ?? '')
}
