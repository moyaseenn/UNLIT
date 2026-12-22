import {settings,dialsOf,fill} from '/Users/yaseenmo/Developer/unlit/src/stage/dials.ts'
import {spawnSync} from 'node:child_process'
for (const b of ['65-listmethods','65-tuples','65-maps']){const {place}=await import(`/Users/yaseenmo/Developer/unlit/src/content/town/places/${b}.ts`)
for(const f of place.floors) if(f.opener.kind==='toy'){const o=f.opener;const w=settings(dialsOf(o.code)).filter(v=>spawnSync('python3',['-c',fill(o.code,v)],{encoding:'utf8'}).stdout.trim()===o.goal);console.log(b,JSON.stringify(w))}}
