#!/bin/zsh
cd ~/Developer/unlit-try/live/builder
GO='until document.querySelector(".keys").textContent.includes("Go on")'
RUN='until document.querySelector(".keys").textContent.includes("Run it")'
ASK='until document.querySelector(".answer textarea")'
A=$(printf 'print("SQUAWK!")\nprint(biscuits)' | python3 .cache/typing.py)
B=$(printf 'mood = hours * 2 - biscuits\nif mood > 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("Look the other way, please.")' | python3 .cache/typing.py)
S="key Enter; $GO; wait 300; key Enter; wait 300; $GO; wait 400; key Enter; $ASK; wait 200; type 3; key Enter; $RUN; $A; key Meta+Enter; wait 600; key Space; $GO; wait 400; key Enter; wait 400; $GO; wait 500; shot d1; wait 400; key Enter; wait 500; $GO; wait 500; shot a2; key Enter; $ASK; wait 600; shot g2; type 12; key Enter; wait 500; $GO; wait 600; shot w2; key Enter; $RUN; wait 800; shot p2; key Enter; $B; wait 500; shot t2; key Meta+Enter; wait 6500; shot r2; $RUN; wait 1500; shot x2; eval game.stage.editor.code"
.cache/par.sh l 1366 768 "$S"
date
