const {course:c}=await import('/Users/yaseenmo/Developer/unlit/src/content/skills/ml.ts');const fs=await import('node:fs')
const src=fs.readFileSync('/Users/yaseenmo/Developer/unlit/src/content/skills/ml.ts','utf8')
const K=new Map();for(const s of c.streets)for(const l of s.lessons)for(const k of l.skills)K.set(k.id,k)
const cl=(ids,s=new Set)=>{for(const i of ids)if(!s.has(i)&&K.has(i)){s.add(i);cl(K.get(i).needs,s)}return s}
const direct=new Set(c.finals.flatMap(f=>f.uses)),d=cl([...direct]);const b=new Set(c.streets.flatMap(s=>s.build.uses)),bd=cl([...b])
console.log('skills',K.size,'named in finals',direct.size,'with needs',d.size,'missing:',[...K.keys()].filter(i=>!d.has(i)).join(' '))
console.log('builds direct',b.size,'neither directly:',[...K.keys()].filter(i=>!direct.has(i)&&!b.has(i)).length)
for(const f of c.finals)console.log(f.id,f.uses.length,'dup',f.uses.length-new Set(f.uses).size,'closure',cl(f.uses).size)
const noslip=[...K.values()].filter(k=>!k.slips?.length).map(k=>k.id);console.log('no slips',noslip)
const seen={};for(const k of K.values())for(const s of k.slips??[]){(seen[s]??=[]).push(k.id)};console.log('double slips',Object.entries(seen).filter(([,v])=>v.length>1))
for(const m of src.match(/(salt|star)\s*=\s*\{[\s\S]*?as const/g)){const n=m.slice(0,4);for(const x of m.matchAll(/(\w+): '/g))if(!src.includes(n+'.'+x[1]))console.log('unused',n,x[1])}
console.log('house sizes',c.streets.flatMap(s=>s.lessons).map(l=>l.skills.length).join(','))
console.log('new/grow/stay',c.streets.flatMap(s=>s.lessons).filter(l=>l.isNew===false).map(l=>l.id))
