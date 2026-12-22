#!/bin/zsh
# single parts of the Stair Organ from a saved state: .cache/organ2.sh <out> <w> <h> <a|b|c>   a: piece 2 with the aunt, b: the change and the last light, c: only the street, lit
cd ~/Developer/unlit-try/live/builder
GO='until document.querySelector(".keys").textContent.includes("Go on")'
RUN='until document.querySelector(".keys").textContent.includes("Run it"); wait 700'
ASK='until document.querySelector(".answer textarea")'
FAST='until document.querySelector(".keys").textContent.includes("Faster")'
T(){ python3 .cache/typing.py; }
NEW='key Meta+a; key Backspace'
MOVED='def moved(note):\n    if note == 0:\n        return 0\n    return note + up\n'
BEST='def highest(notes):\n    best = 0\n    for note in notes:\n        if moved(note) > best:\n            best = moved(note)\n    return best\n'
COUNT='def sounding(notes):\n    count = 0\n    for note in notes:\n        if note != 0:\n            count += 1\n    return count\n'
ASKS='if highest(tune) > top:\n    print(highest(tune))\nelse:\n    play(tune)'
C1='for note in tune:\n    print(note)'
C4="${MOVED}${BEST}${COUNT}def play(notes):\n    for note in notes:\n        print(moved(note))\n    print(sounding(notes))\n${ASKS}"
C5="${MOVED}${BEST}${COUNT}def play(notes):\n    last = 0\n    for note in notes:\n        if note != 0:\n            last = moved(note)\n        print(last)\n    print(sounding(notes))\n${ASKS}"
P2=$(printf "${MOVED}for note in tune:\n    print(moved(note))" | T)
P5=$(printf "$C5" | T)
KEEP(){ python3 -I -c 'import sys; print("eval (game.book.keep(\"build-65-2\", \"%s\"), game.book.keep(\"build-65-2/at\", \"%s\"), 0)" % (sys.argv[1], sys.argv[2]))' "$1" "$2"; }
L="game.world.lot(game.world.island.lots.findIndex(l=>l.id==='build-65-2'))"
WHERE="eval [game.world.body.x-$L.s, game.world.body.y-$L.y, game.world.body.on?.id]"
case $4 in
a) S="$(KEEP "$C1" 1); wait 600; key Enter; $GO; wait 400; shot a2; key Enter; $ASK; wait 300; type 6 0 8; key Enter; wait 500; $RUN; $NEW; $P2; key Meta+Enter; $FAST; film u,30,350; key Space; $GO; wait 400; shot c2; wait 400; key Enter; wait 300; film y,22,250; $GO; wait 300; shot d2" ;;
b) S="$(KEEP "$C4" 4); wait 600; key Enter; $GO; wait 400; shot a5; key Enter; $ASK; wait 300; type 5 5 5 3; key Enter; wait 500; $RUN; $NEW; $P5; wait 300; shot t5; key Meta+Enter; $FAST; key Space; $GO; wait 400; shot c5; wait 400; key Enter; wait 500; $GO; wait 300; shot d5; key Enter; wait 600; $GO; wait 500; shot l5; key Enter; film z,26,300; shot e1; wait 9000; shot e2; eval game.world.put($L.s-1.5)&&0; pass 1500; shot h0; tap Space 160; pass 1200; shot h1; $WHERE; down ArrowRight; tap Space 150; up ArrowRight; pass 1000; $WHERE; shot h2; tap ArrowRight 120; pass 900; $WHERE; tap ArrowRight 160; pass 900; $WHERE; shot h3; tap ArrowRight 160; pass 900; $WHERE; tap ArrowRight 160; pass 900; $WHERE; shot h4; eval game.world.put($L.s+2.9)&&0; pass 900; shot h5; key Enter; film x,30,300; shot h6" ;;
c) IDX="game.world.places[game.world.island.lots.findIndex(l=>l.id==='build-65-2')].thing"
   UPALL="until $IDX.stairs.filter(s=>s.n>0&&Math.abs(s.air.y-s.air.goal)<0.05).length>=6"
   NEARS="eval [...game.spots.values()].filter(s=>s.id.startsWith('build-65-2')).map(s=>[s.id,s.near(),s.label])"
   S="$(KEEP "$C5" all); eval game.world.light(game.world.island.lots.findIndex(l=>l.id==='build-65-2'),5)&&0; eval game.world.put($L.s-9)&&0; pass 700; eval game.world.put($L.s-1.9)&&0; $UPALL; pass 6500; $NEARS; shot h0; play ArrowRight 0 200,Space 30 230; pass 1100; $WHERE; shot h1; play ArrowRight 0 160,Space 30 230; pass 1100; $WHERE; shot h2; play ArrowRight 0 160,Space 30 230; pass 1100; $WHERE; shot h3; play ArrowRight 0 160,Space 30 230; pass 1100; $WHERE; shot h4; play ArrowRight 0 160; pass 1100; $WHERE; eval game.world.put($L.s+2.9)&&0; pass 1500; $NEARS; shot h5; key Enter; film x,30,300; $NEARS; shot h6" ;;
esac
SITE=build-65-2 .cache/par.sh $1 $2 $3 "$S"
date
