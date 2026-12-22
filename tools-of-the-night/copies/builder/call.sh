#!/bin/zsh
# whoever looks after a big program calls, the parrot's words beside his head at three sizes and in the street, walking past, and the Jukebox's machine close up: .cache/call.sh <out> [p|j]   p: only the parrot, j: only the Jukebox
cd ~/Developer/unlit-try/live/builder
KEYS='document.querySelector(".keys").textContent'
at(){ echo "game.world.island.lots.findIndex(l=>l.id==='$1')"; }
J=$(at build-65-1); M="game.world.lot($J)"; UP="until window.game && game.world && game.world.island && game.world.lot; wait 1200"
FULL=$(python3 - <<'P'
import json
h='print("SQUAWK!")\nprint(biscuits)\nmood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("biscuit thief")\n'
a='if rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")'
print(json.dumps(h+a))
P
)
run(){ echo "key Meta+Enter; until $KEYS.includes('Faster'); film $1,22,330; key Space; until $KEYS.includes('Go on')||$KEYS.includes('Run it'); wait 500; shot $1z"; }
# from fourteen metres before the cage: he strikes a lamp and calls, then she walks there
S="eval game.guide.stop(); eval game.world.put($M.s-13)&&0; wait 1500; eval game.doorstep.call(); film n,16,450; play ArrowRight 0 1500; wait 400; shot n1; play ArrowRight 0 1100; wait 900; shot n2; wait 1600; shot n3"
# past it: the next one calls, and nobody pulls when she comes back
S="$S; play ArrowRight 0 2300; wait 3200; shot o1; play ArrowLeft 0 1900; wait 2600; shot o2"
# his words in the street and at the desk, the whole program is there already
near(){ echo "until [...game.spots.values()].some(s=>s.id==='$1'&&s.near()); wait 900; key Enter; until $KEYS.includes('Run it')||$KEYS.includes('Go on'); wait 1100"; }
back(){ echo "key Enter; wait 700"; }
S="$S; eval game.guide.stop(); eval game.book.keep('build-65-1', $FULL); eval game.book.keep('build-65-1/at','all'); eval game.world.light($J,5)&&0; eval game.world.put($M.s-9)&&0; wait 900; eval game.world.put($M.s-0.2)&&0; film v,26,450; $(near build-65-1); $(run k); $(back); size 1093,520; wait 1500; $(run s); $(back); size 1920,1080; wait 2200; $(run b); size 1366,768; wait 900"
[ "$2" = j ] && S="wait 100"
[ "$2" = w ] && S="eval game.guide.stop(); eval game.book.keep('build-65-1', $FULL); eval game.book.keep('build-65-1/at','all'); eval game.world.light($J,5)&&0; eval game.world.put($M.s-9)&&0; wait 900; eval game.world.put($M.s-0.2)&&0; film v,26,450; $(near build-65-1); $(run k); $(back); size 1093,520; wait 1500; $(run s); $(back); size 1920,1080; wait 2200; $(run b); size 1366,768; wait 900"
if [ "$2" = w ]; then
  Q=$(at build-65-4); N="game.world.lot($Q)"; CODE=$(python3 -c 'import json;print(json.dumps(open(".cache/juke-6.py").read()))')
  S="$S; goto http://127.0.0.1:4188/?at=build-65-4&full; $UP; eval game.guide.stop(); eval game.book.keep('build-65-4', $CODE); eval game.book.keep('build-65-4/at','6'); eval game.world.light($Q,4)&&0; eval game.world.put($N.s-0.2)&&0; wait 700; $(near build-65-4); wait 1500; shot j0; until $KEYS.includes('Go on'); key Enter; wait 4500; shot j3; size 1093,520; wait 1500; shot j1; size 1920,1080; wait 2200; shot j2; size 1366,768"
elif [ "$2" != p ]; then
  Q=$(at build-65-4); N="game.world.lot($Q)"; CODE=$(python3 -c 'import json;print(json.dumps(open(".cache/juke-6.py").read()))')
  S="$S; goto http://127.0.0.1:4188/?at=build-65-4&full; $UP; eval game.guide.stop(); eval game.world.put($N.s-12)&&0; wait 1500; eval game.doorstep.call(); film c,12,500; play ArrowRight 0 2300; wait 1500; shot c1"
  S="$S; eval game.book.keep('build-65-4', $CODE); eval game.book.keep('build-65-4/at','all'); eval game.world.light($Q,5)&&0; eval game.world.put($N.s-0.2)&&0; wait 700; $(near build-65-4); shot j0; $(run j); size 1093,520; wait 1500; shot j1; size 1920,1080; wait 2200; shot j2; size 1366,768"
  for q in 2 3; do R="game.world.lot($(at build-65-$q))"; S="$S; goto http://127.0.0.1:4188/?at=build-65-$q&full; $UP; eval game.guide.stop(); eval game.world.put($R.s-12)&&0; wait 1500; eval game.doorstep.call(); wait 3600; shot q$q; play ArrowRight 0 2300; wait 1500; shot r$q"; done
fi
SITE=build-65-1 .cache/par.sh $1 1366 768 "$S"
date
