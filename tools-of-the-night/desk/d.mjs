import {readdirSync,readFileSync} from 'node:fs'
const D='/Users/yaseenmo/Developer/unlit/src/content/deck/'
const pat=new RegExp(process.argv[2])
for(const f of readdirSync(D).filter(f=>f.endsWith('.json')&&f!=='outline.json'))for(const l of JSON.parse(readFileSync(D+f)))for(const s of [...l.steps,...l.practice])if(pat.test(s.id)){console.log('=====',s.id,s.mode,s.recursive||'',s.method||'');if(s.starter)console.log(s.starter);console.log((s.prompt||'').slice(0,500));for(const c of s.checks)console.log('  ',c.setup??'',c.call??'','->',JSON.stringify(c.want));console.log('ANS\n'+s.answers?.[0])}
