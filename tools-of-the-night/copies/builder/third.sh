#!/bin/zsh
# one browser, many looks before the hand in: the Safe's words under its chin, the whole word behind its door, walking round it, its toy and "Change the program", then the Parrot's page at the small size with Why?, the tin beside THE ADMIRAL, and the organ with a return inside the loop: .cache/third.sh <out> [b]   b: only the Parrot and the organ
cd ~/Developer/unlit-try/live/builder
KEYS='document.querySelector(".keys").textContent'
GO="until $KEYS.includes('Go on')"
at(){ echo "game.world.island.lots.findIndex(l=>l.id==='$1')"; }
I=$(at build-65-3); T="game.world.places[$I].thing"; L="game.world.lot($I)"
O="{rest:s=>new Promise(r=>setTimeout(r,s*1000)),say(){}}"
three(){ echo "shot $1; size 1093,520; wait 1500; shot $1s; size 1920,1080; wait 2200; shot $1b; size 1366,768; wait 1200"; }
FULL=$(python3 -c 'import json;print(json.dumps(open(".cache/safe-6.py").read()))')
# the whole program is saved: run it again at the desk, so its own words come
S="until $T; eval game.book.keep('build-65-3', $FULL); eval game.book.keep('build-65-3/at','all'); eval game.world.light($I,5)&&0; eval game.world.put($L.s-9)&&0; pass 700; eval game.world.put($L.s+0.2)&&0; pass 2500; shot v1"
S="$S; eval game.world.put($L.s+2.5)&&0; until [...game.spots.values()].some(s=>s.id.startsWith('build-65-3 ')&&s.near()); pass 500; shot p0; key Enter; film p,20,400; shot p1; pass 3000; shot p2"
S="$S; eval game.world.put($L.s-2.6)&&0; eval $T.asked('47',$O).then(()=>$T.line('OPEN 4',0,$O)).then(()=>$T.line('L E M O N',1,$O)).then(()=>0); pass 1500; shot w0"
for q in 1 2 3 4 5 6 7 8 9; do S="$S; play ArrowRight 0 260; pass 450; shot w$q"; done
S="$S; eval $T.end($O).then(()=>0); pass 9000; shot w10"
S="$S; eval game.world.put($L.s-0.2)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-3'&&s.near()); pass 400; shot x0; key Enter; until $KEYS.includes('Run it')||$KEYS.includes('Go on'); wait 900; shot x1; key Meta+Enter; until $KEYS.includes('Faster'); film x,40,450; $(three x2)"
C=$(python3 - <<'P'
import json
h='print("SQUAWK!")\nprint(biscuits)\nmood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6%s:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("biscuit thief")\n'
a='if rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")'
print(json.dumps(h%''+'\n'.join('    '+l for l in a.split('\n')))); print(json.dumps(h%' or hours >= 8'+a))
print(json.dumps('def moved(note):\n    if note == 0:\n        return 0\n    return note + up\n\ndef highest(notes):\n    best = 0\n    for note in notes:\n        if moved(note) > best:\n            best = moved(note)\n        return best\n\nif highest(tune) > top:\n    print(highest(tune))\nelse:\n    for note in tune:\n        print(moved(note))'))
P
)
A=$(print -r -- "$C" | sed -n 1p); B=$(print -r -- "$C" | sed -n 2p); D=$(print -r -- "$C" | sed -n 3p)
J=$(at build-65-1); M="game.world.lot($J)"; UP="until window.game && game.world && game.world.island && game.world.lot; wait 1200"
[ "$2" = b ] && S="wait 100"
S="$S; size 1093,520; goto http://127.0.0.1:4188/?at=build-65-1&full; $UP; eval game.world.put($M.s-0.6)&&0; wait 900; eval game.book.keep('build-65-1', $A); eval game.book.keep('build-65-1/at','2'); eval game.book.keep('build-65-1/said2','4'); eval game.world.light($J,2)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-1'&&s.near()); wait 1500; key Enter; until $KEYS.includes('Run it'); wait 900; key Meta+Enter; until $KEYS.includes('Faster'); wait 600; key Space; until $KEYS.includes('Why?'); wait 1800; shot k2; key Escape; wait 900; key w; wait 1600; shot k3; key w; wait 1600; shot k4; key Escape; wait 2500"
S="$S; size 1366,768; eval game.book.keep('build-65-1', $B); eval game.book.keep('build-65-1/at','all'); eval game.world.light($J,5)&&0; eval game.world.put($M.s-9)&&0; pass 700; eval game.world.put($M.s+2.7)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-1 biscuits'&&s.near()); pass 500; key Enter; film q,14,500; shot q1"
K=$(at build-65-2); N="game.world.lot($K)"
S="$S; goto http://127.0.0.1:4188/?at=build-65-2&full; $UP; eval game.world.put($N.s-0.6)&&0; wait 900; eval game.book.keep('build-65-2', $D); eval game.book.keep('build-65-2/at','2'); eval game.book.keep('build-65-2/said2','9'); eval game.world.light($K,2)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-2'&&s.near()); wait 1500; shot o0; key Enter; until $KEYS.includes('Run it'); wait 900; shot o1; key Meta+Enter; until $KEYS.includes('Faster'); wait 600; key Space; until $KEYS.includes('Why?'); wait 1800; shot o2; key Escape; wait 900; key w; wait 1600; shot o3; key w; wait 1600; shot o4"
SITE=build-65-3 .cache/par.sh $1 1366 768 "$S"
date
