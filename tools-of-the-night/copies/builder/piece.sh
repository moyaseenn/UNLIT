#!/bin/zsh
# the beginner's own wrong program in the third piece, its Why?, the steps, the three hints, out into the street, and then the lit scales with the biscuits: .cache/piece.sh <out> <w> <h>
cd ~/Developer/unlit-try/live/builder
CODES=$(python3 - <<'P'
import json
h='print("SQUAWK!")\nprint(biscuits)\nmood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6%s:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("biscuit thief")\n'
a='if rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")'
print(json.dumps(h%''+'\n'.join('    '+l for l in a.split('\n')))); print(json.dumps(h%' or hours >= 8'+a))
P
)
CODE=${CODES%%$'\n'*}; FULL=${CODES##*$'\n'}
KEYS='document.querySelector(".keys").textContent'
I="game.world.island.lots.findIndex(l=>l.id==='build-65-1')"; L="game.world.lot($I)"
S="eval game.book.keep('build-65-1', $CODE); eval game.book.keep('build-65-1/at','2'); eval game.book.keep('build-65-1/said2','4'); eval game.world.light($I,2)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-1'&&s.near()); wait 1500; shot a0; key Enter; until $KEYS.includes('Run it'); wait 900; shot a1; key Meta+Enter; until $KEYS.includes('Faster'); wait 600; film r,20,300; until $KEYS.includes('Why?'); film b,8,90; wait 1500; shot b1; key Escape; wait 900; shot b2; key w; wait 1600; shot c1; key w; wait 1600; shot c2; key ArrowLeft; wait 900; shot d1; key ArrowLeft; key ArrowLeft; wait 900; shot d2; key h; wait 1200; shot h1; key h; wait 1200; shot h2; key h; wait 1200; shot h3; key Escape; wait 2500; shot e1"
S="$S; eval game.book.keep('build-65-1', $FULL); eval game.book.keep('build-65-1/at','all'); eval game.world.light($I,5)&&0; eval game.world.put($L.s-9)&&0; pass 700; eval game.world.put($L.s+0.2)&&0; pass 3000; film p,16,500; eval game.world.put($L.s+2.7)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-1 biscuits'&&s.near()); pass 500; shot q0; key Enter; film q,24,400; shot q1"
.cache/par.sh $1 $2 $3 "$S"
date
