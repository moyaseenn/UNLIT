#!/bin/zsh
# one browser, many looks: the Safe in the street, its face, its open door, people walking round it, the toy, each at three sizes, and then the Parrot's page with the wrong program at the small and the large size: .cache/second.sh <out>
cd ~/Developer/unlit-try/live/builder
KEYS='document.querySelector(".keys").textContent'
GO="until $KEYS.includes('Go on')"
I="game.world.island.lots.findIndex(l=>l.id==='build-65-3')"; T="game.world.places[$I].thing"; L="game.world.lot($I)"
O="{rest:s=>new Promise(r=>setTimeout(r,s*1000)),say(){}}"
three(){ echo "shot $1; size 1093,520; wait 1500; shot $1s; size 1920,1080; wait 2200; shot $1b; size 1366,768; wait 1200"; }
S="until $T; wait 1500; shot v0; eval game.world.light($I,5)&&0; wait 2500; $(three v1); eval game.world.put($L.s-7)&&0; wait 2500; shot v2"
S="$S; eval $T.asked('47',$O).then(()=>($T.line('OPEN 4',0,$O),0)); wait 1500; down ArrowRight; film w,20,300; up ArrowRight; wait 500; eval $T.begin($O).then(()=>0); wait 1200; shot w9"
S="$S; eval game.world.put($L.s+2.5)&&0; wait 1500; shot p0; key Enter; film p,18,450"
S="$S; eval game.world.put($L.s-0.6)&&0; wait 2500; key Enter; $GO; wait 600; $(three f0); eval $T.asked('50',$O).then(()=>$T.line('LOWER *********',0,$O)).then(()=>0); wait 500; shot f1; eval $T.asked('5',$O).then(()=>$T.line('HIGHER *****',0,$O)).then(()=>0); wait 400; shot f2; eval $T.asked('5',$O).then(()=>$T.line('SULK',0,$O)).then(()=>0); wait 200; shot f3; eval $T.asked('25',$O).then(()=>$T.line('LOWER *******',0,$O)).then(()=>0); wait 200; shot f4; eval $T.line('SHUT',0,$O).then(()=>0); wait 300; shot f5"
S="$S; eval $T.begin($O).then(()=>0); wait 600; eval $T.asked('47',$O).then(()=>($T.line('OPEN 4',0,$O),0)); film g,14,300; wait 1500; $(three g1); eval $T.line('L E M O N',0,$O).then(()=>0); wait 1200; $(three g2); eval $T.begin($O).then(()=>0); wait 900; shot g3"
CODES=$(python3 - <<'P'
import json
h='print("SQUAWK!")\nprint(biscuits)\nmood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("biscuit thief")\n'
a='if rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")'
print(json.dumps(h+'\n'.join('    '+l for l in a.split('\n'))))
P
)
J="game.world.island.lots.findIndex(l=>l.id==='build-65-1')"
S="$S; size 1093,520; goto http://127.0.0.1:4188/?at=build-65-1&full; until window.game && game.world && game.world.island && game.world.lot; wait 1200; eval game.world.put(game.world.lot($J).s-0.6)&&0; wait 900; eval game.book.keep('build-65-1', $CODES); eval game.book.keep('build-65-1/at','2'); eval game.book.keep('build-65-1/said2','4'); eval game.world.light($J,2)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-1'&&s.near()); wait 1500; key Enter; until $KEYS.includes('Run it'); wait 900; shot k1; key Meta+Enter; until $KEYS.includes('Faster'); wait 600; film kr,8,500; key Space; until $KEYS.includes('Why?'); wait 1800; shot k2; key Escape; wait 900; key w; wait 1600; shot k3; key w; wait 1600; shot k4; key h; wait 1200; key h; wait 1200; key h; wait 1200; shot k5; size 1920,1080; wait 2500; shot k6; key h; wait 1000; key w; wait 1600; shot k7; key Enter; wait 1200; shot k8"
SITE=build-65-3 .cache/par.sh $1 1366 768 "$S"
date
