import fs from 'fs'
const d='/Users/yaseenmo/Developer/unlit/src/content/town/places/'
const ed=(n,rs)=>{let s=fs.readFileSync(d+n,'utf8');for(const [a,b] of rs){if(s.split(a).length!==2)throw new Error('not once: '+a);s=s.replace(a,()=>b)}fs.writeFileSync(d+n,s)}
ed('ml-forest.ts',[
["'Harbour. And not one of them said Harbour.'","'Not one of them said Harbour. Together they all did.'"],
["'Blue. Three aunts have stopped speaking to me. Bliss.'","'Three aunts are not speaking to me. Lovely, quiet, blue.'"],
["'Stay. Only one of us had read about Petra.'","'Only one of us had read about Petra. We stay.'"],
])
ed('ml-cluster.ts',[["'A grandmother with seven children'","'A grandmother of five'"]])
