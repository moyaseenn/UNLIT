#!/bin/zsh
# the whole Stair Organ with real keys: .cache/organ.sh <out> <w> <h> [first..last piece to play, 1-5]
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
P1=$(printf 'for note in tune:\n    print(note)' | T)
P2=$(printf "${MOVED}for note in tune:\n    print(moved(note))" | T)
P3=$(printf "${MOVED}${BEST}def play(notes):\n    for note in notes:\n        print(moved(note))\n${ASKS}" | T)
P4=$(printf "${MOVED}${BEST}${COUNT}def play(notes):\n    for note in notes:\n        print(moved(note))\n    print(sounding(notes))\n${ASKS}" | T)
P5=$(printf "${MOVED}${BEST}${COUNT}def play(notes):\n    last = 0\n    for note in notes:\n        if note != 0:\n            last = moved(note)\n        print(last)\n    print(sounding(notes))\n${ASKS}" | T)
END="wait 400; key Enter; wait 500; $GO; wait 400"
S="shot s0; key Enter; $GO; wait 300; shot a0; key Enter; wait 300; $GO; wait 400; shot a1; key Enter; $ASK; wait 300; shot g1; type 0; key Enter; $RUN; shot p1; $P1; wait 200; key Meta+Enter; film v,40,300; $GO; wait 300; shot c1; $END; shot d1"
S="$S; key Enter; wait 500; $GO; wait 400; shot a2; key Enter; $ASK; wait 300; type 6 0 8; key Enter; wait 500; $RUN; $NEW; $P2; key Meta+Enter; $FAST; wait 4000; shot r2; key Space; $GO; wait 400; shot c2; $END; shot d2"
S="$S; key Enter; wait 500; $GO; wait 400; key Enter; $ASK; wait 300; type 10; key Enter; wait 500; $RUN; $NEW; $P3; wait 300; shot t3; key Meta+Enter; $FAST; wait 4000; shot r3; key Space; $GO; wait 400; shot c3; $END; shot d3"
S="$S; key Enter; wait 500; $GO; wait 400; key Enter; $ASK; wait 300; type 3; key Enter; wait 500; $RUN; $NEW; $P4; wait 300; shot t4; key Meta+Enter; $FAST; wait 9000; shot r4; key Space; $GO; wait 400; shot c4; $END; shot d4"
S="$S; key Enter; wait 500; $GO; wait 400; key Enter; $ASK; wait 300; type 5 5 5 3; key Enter; wait 500; $RUN; $NEW; $P5; wait 300; shot t5; key Meta+Enter; $FAST; wait 9000; shot r5; key Space; $GO; wait 400; shot c5; $END; shot d5; key Enter; wait 600; $GO; wait 500; shot l5; key Enter; wait 2600; shot e1; eval game.stage.editor.code; eval game.book.level('build-65-2'); wait 4000; shot e2"
L="game.world.lot(game.world.island.lots.findIndex(l=>l.id==='build-65-2'))"
# street: it lives on. Up the stairs one after the other, along on top of them, and another tune
J(){ echo "down ArrowRight; wait $1; down Space; wait 170; up Space; wait $2; up ArrowRight; wait 900; eval [game.world.body.x-$L.s, game.world.body.y-$L.y, game.world.body.on?.id]"; }
W="wait 1500; film w,24,250; eval game.world.put($L.s-0.9)&&0; wait 700; down Space; wait 170; up Space; wait 1100; shot k0; eval [game.world.body.x-$L.s, game.world.body.y-$L.y, game.world.body.on?.id]; $(J 60 200); shot k1; $(J 60 200); shot k2; $(J 60 200); $(J 60 200); shot k3; eval game.world.put($L.s+2.9)&&0; wait 900; shot k4; key Enter; film x,30,300; shot k5"
SITE=build-65-2 .cache/par.sh $1 $2 $3 "$S; $W"
date
