// names the hero behind a blade number
import { HEROES } from '../house/src/grass.ts'
let i = 13; for (const v in HEROES) for (const h of HEROES[v]) { if (process.argv.slice(2).map(Number).includes(i)) console.log(i, v, JSON.stringify(h)); i++ }
console.log('heroes end at', i)
