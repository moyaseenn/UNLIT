import fs from 'fs'
const f='/Users/yaseenmo/Developer/unlit/src/content/town/places/ml-tree.ts'
let s=fs.readFileSync(f,'utf8')
const r=(a,b)=>{if(s.split(a).length!==2)throw new Error('not once: '+a);s=s.replace(a,()=>b)}
r("done: 'Left got over. Right came back wet. Mostly. Why mostly?'","done: 'Even on the left, one came back. Why that one?'")
r("Return the number with the lowest total, first on a draw.'","Return the number with the lowest total. Draws go to the first.'")
r("Each number in `cuts` asks: was the wind at most this? That splits the rows in two.","Each number in `cuts` asks: wind at most this? That splits the rows in two.")
r("I left her a number and never said where it came from. It came from the notebook. I should have said.","I left her a number and never said how I got it. From the notebook. I should have said.")
r("side: 'the 1s and 0s on one path' },\n      opener: {\n        kind: 'leap'","side: 'what `wrong` counts, one path at a time' },\n      opener: {\n        kind: 'leap'")
r("'Question A has one tidy side. Everybody else is lost on the other.'","'Question a is tidy on one side and a mess on the other.'")
r(/job: 'Rows are `\[snow.*',/.exec(s)[0],"job: 'Question one: snow at most `deep`? Question two: wind at most `strong`? Each side\\'s sign says what most there did. Write `ask_first(rows, deep, strong)`. Return `SNOW` or `WIND`, whichever is wrong for fewer. Draws are `SNOW`.',")
r("rows: '`back` is 1 if they turned back'","rows: '[snow, wind, 1 if turned back]'")
r(/job: 'Each animal is.*',/.exec(s)[0],"job: 'Asking a word sorts `animals` into a yes pile and a no pile. Write `ask(animals, words)`. Return the word whose larger pile is smallest, the first one on a draw.',")
r("animals: 'one list of words per animal'","animals: 'per animal, the words that fit it'")
r(/job: '`rows` are old loaves.*',/.exec(s)[0],"job: 'For each new heat, look at the old loaves on the same side of `cut`. Say what most of them were. `cut` itself is low, draws are `BURNT`. Write `bake(rows, cut, heats)`. Return the words.',")
r("rows: '`how` is FINE or BURNT'","rows: 'old loaves: the heat, FINE or BURNT'")
fs.writeFileSync(f,s)
