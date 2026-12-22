import {readdirSync} from 'node:fs'
const dir='/Users/yaseenmo/Developer/unlit/src/content/skills/'; const S=new Map(), L=[], C={}
for(const f of readdirSync(dir).filter(f=>f.endsWith('.ts')&&f!='types.ts')){const {course:c}=await import(dir+f);C[c.id]=c;for(const s of c.streets)for(const l of s.lessons){for(const k of l.skills)S.set(k.id,{...k,house:l.id,course:c.id})}}
const seen=new Set();const prev=new Set()
const go=i=>{if(seen.has(i))return;seen.add(i);for(const n of S.get(i)?.needs??[])go(n)}
for(const s of C.ml.streets){for(const l of s.lessons)for(const k of l.skills)go(k.id)
 const h={};for(const i of seen){const k=S.get(i);if(k&&k.course!='ml'&&!prev.has(i))(h[k.course]??={},h[k.course][k.house]=(h[k.course][k.house]??0)+1);prev.add(i)}
 console.log(s.name);for(const c in h)console.log('   ',c,Object.keys(h[c]).length,'houses:',Object.keys(h[c]).join(' '))}
// 65 streets
const maxs=Object.fromEntries(C['65'].streets.map((s,i)=>[s.name,s.lessons.map(l=>l.id)]))
const all=new Set([...seen].filter(i=>S.get(i)?.course=='math').map(i=>S.get(i).house));console.log('math total houses',all.size,[...all].join(' '))
