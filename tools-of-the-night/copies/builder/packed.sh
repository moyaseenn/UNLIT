#!/bin/zsh
# one look at the packed file: the Jukebox lit in the street with other songs, and the parrot's words there and at the desk: .cache/packed.sh <out>
cd ~/Developer/unlit-try/live/builder
KEYS='document.querySelector(".keys").textContent'
at(){ echo "game.world.island.lots.findIndex(l=>l.id==='$1')"; }
F="file:///Users/yaseenmo/Developer/unlit/dist/UNLIT.html"
UP="until window.game && game.world && game.world.island && game.world.lot; wait 1200"
FULL=$(grep -m1 -A0 'nothing' /dev/null; python3 - <<'P'
import json
h='print("SQUAWK!")\nprint(biscuits)\nmood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("biscuit thief")\n'
a='if rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")'
print(json.dumps(h+a))
P
)
CODE=$(python3 -c 'import json;print(json.dumps(open(".cache/juke-7.py").read()))')
J=$(at build-65-1); M="game.world.lot($J)"; Q=$(at build-65-4); N="game.world.lot($Q)"
near(){ echo "until [...game.spots.values()].some(s=>s.id==='$1'&&s.near()); wait 900; key Enter; until $KEYS.includes('Run it')||$KEYS.includes('Go on'); wait 1100"; }
S="eval game.guide.stop(); eval game.book.keep('build-65-4', $CODE); eval game.book.keep('build-65-4/at','all'); eval game.world.light($Q,5)&&0; eval game.world.put($N.s-9)&&0; wait 900; eval game.world.put($N.s-0.2)&&0; film e,16,600; shot e9"
S="$S; goto $F?at=build-65-1&full; $UP; eval game.guide.stop(); eval game.book.keep('build-65-1', $FULL); eval game.book.keep('build-65-1/at','all'); eval game.world.light($J,5)&&0; eval game.world.put($M.s-9)&&0; wait 900; eval game.world.put($M.s-0.2)&&0; film v,22,450; $(near build-65-1); key Meta+Enter; until $KEYS.includes('Faster'); film k,14,330"
BASE=$F SITE=build-65-4 .cache/par.sh $1 1366 768 "$S"
date
