#!/bin/zsh
# the Parrot out in the street once it's lit: .cache/biscuit.sh <out> <w> <h>   he says his lines, then a biscuit is eaten and he says them again
cd ~/Developer/unlit-try/live/builder
CODE='print("SQUAWK!")\nprint(biscuits)\nmood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6 or hours >= 8:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("Look the other way, please.")\nif rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")'
KEEP=$(python3 -I - "$CODE" <<'P'
import sys,json
print("eval (game.book.keep('build-65-1', %s), game.book.keep('build-65-1/at', 'all'), 0)" % json.dumps(sys.argv[1].replace('\\n','\n')).replace(';',','))
P
)
I="game.world.island.lots.findIndex(l=>l.id==='build-65-1')"; L="game.world.lot($I)"
NEARS="eval [...game.spots.values()].filter(s=>s.id.startsWith('build-65-1')).map(s=>[s.id,s.near(),s.label])"
S="$KEEP; eval game.world.light($I,5)&&0; eval game.world.put($L.s-9)&&0; pass 700; eval game.world.put($L.s+0.2)&&0; pass 3000; film a,24,400; until [...game.spots.values()].some(s=>s.id==='build-65-1 biscuits'); eval game.world.put($L.s+2.7)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-1 biscuits'&&s.near()); pass 500; $NEARS; shot b0; key Enter; film b,30,400; shot b1"
.cache/par.sh $1 $2 $3 "$S"
date
