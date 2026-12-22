import {readFileSync,readdirSync} from 'fs'
const d='/Users/yaseenmo/Developer/unlit/src/content/deck/'
const all=readdirSync(d).filter(f=>f.endsWith('.json')&&f!=='outline.json').flatMap(f=>JSON.parse(readFileSync(d+f))).flatMap(l=>[...l.steps,...l.practice]).filter(s=>s.id.startsWith('65-input/'))
console.log(JSON.stringify(Object.fromEntries(all.map(s=>[s.id.slice(9),s.checks]))))
