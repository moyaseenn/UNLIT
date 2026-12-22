import fs from 'fs'
const f='/Users/yaseenmo/Developer/unlit/src/content/town/places/ml-forest.ts'
let s=fs.readFileSync(f,'utf8')
const r=(a,b)=>{if(s.split(a).length!==2)throw new Error('not once: '+a);s=s.replace(a,()=>b)}
r('Go, then. Two hands to one. Somebody run and tell Birgit.','Go, then. Two hands to one. Will somebody tell Birgit?')
r(/job: 'Everybody in `tries`.*',/.exec(s)[0],"job: 'All the words in `tries` are equally long. For each place in the word, take the letter most people read, the earliest read on a draw. Write `label(tries)`. Return the word.',")
r("tries: 'what each person read'","tries: 'the same label, read by each person'")
r(/job: 'Each aunt says one.*',/.exec(s)[0],"job: 'Write `listen(says, trust)`. Both lists have the aunts in the same order. Add up the trust behind each colour. Return the colour with the most trust, the earliest said on a draw.',")
r(/job: 'Each row in `told`.*',/.exec(s)[0],"job: 'Write `believe(told)`. Every row is `[source, news]`. A source counts once, with the first news it gave. Return the news that comes from the most sources, the earliest on a draw.',")
fs.writeFileSync(f,s)
