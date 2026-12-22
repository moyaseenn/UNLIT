#!/bin/zsh
# the whole Parrot with real keys: .cache/full.sh <out> <w> <h>
cd ~/Developer/unlit-try/live/builder
GO='until document.querySelector(".keys").textContent.includes("Go on")'
RUN='until document.querySelector(".keys").textContent.includes("Run it"); wait 700'
ASK='until document.querySelector(".answer textarea")'
FAST='until document.querySelector(".keys").textContent.includes("Faster"); wait 200; key Space'
T(){ python3 .cache/typing.py; }
A=$(printf 'print("SQUAWK!")\nprint(biscuits)' | T)
B=$(printf 'mood = hours * 2 - biscuits\nif mood > 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("Look the other way, please.")' | T)
C=$(printf 'if rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")' | T)
OUT="wait 400; key Enter; wait 500; $GO; wait 400"
S="until [...game.spots.values()].some(s=>s.id==='build-65-1'&&s.near()); key Enter; $GO; wait 300; shot i0; key Enter; wait 500; $GO; wait 500; shot i1; key Enter; wait 2500; shot i2; $ASK; wait 200; type 3; key Enter; $RUN; $A; key Meta+Enter; $FAST; $GO; $OUT; key Enter; wait 500; $GO; wait 400; key Enter; $ASK; wait 300; type 13; key Enter; wait 500; $RUN; key Enter; $B; key Meta+Enter; $FAST; $RUN; wait 900; shot x2"
S="$S; key Meta+ArrowUp; key ArrowDown; key ArrowDown; key ArrowDown; key End; key ArrowLeft; key ArrowLeft; key ArrowLeft; key ArrowLeft; type =; wait 200; shot f2; key Meta+Enter; wait 300; key Space; until game.stage.nights && document.querySelector('.say p.printed') && document.querySelector('.say p.printed').textContent.includes('SQUAWK'); wait 2500; shot s2; $GO; wait 300; shot c2; $OUT; shot d2; key Enter; wait 500; $GO; wait 400; shot a3; key Enter; $ASK; wait 300; type 4; key Enter; wait 500; $RUN; wait 600; shot p3; key Meta+ArrowDown; key Enter; key Backspace; $C; wait 300; shot t3; key Meta+Enter; $FAST; $GO; wait 500; shot c3; $OUT; shot d3; key Enter; wait 500; $GO; wait 500; shot a4; key Enter; $ASK; wait 300; type 4; key Enter; wait 500; $GO; wait 400; shot w4; key Enter; $RUN; wait 500; shot p4"
S="$S; key Meta+ArrowUp; key ArrowDown; key ArrowDown; key ArrowDown; key ArrowDown; key ArrowDown; key End; key ArrowLeft; type  or hours >= 8; wait 200; shot t4; key Meta+Enter; $FAST; $GO; wait 500; shot c4; $OUT; shot d4; key Enter; wait 600; $GO; wait 500; shot l4; key Enter; wait 2600; shot e1; wait 2500; shot e2; eval game.stage.editor.code; eval game.book.level('build-65-1'); wait 5000; shot e3"
.cache/par.sh $1 $2 $3 "$S"
date
