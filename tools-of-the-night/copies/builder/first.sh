#!/bin/zsh
# the first slice of the Parrot, with pictures on the way: .cache/first.sh <out> <w> <h>
cd ~/Developer/unlit-try/live/builder
GO='until document.querySelector(".keys").textContent.includes("Go on")'
RUN='until document.querySelector(".keys").textContent.includes("Run it"); wait 700'
ASK='until document.querySelector(".answer textarea")'
T(){ python3 .cache/typing.py; }
A=$(printf 'print("SQUAWK!")\nprint(biscuits)' | T)
B=$(printf 'mood = hours * 2 - biscuits\nif mood > 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("Look the other way, please.")' | T)
S="key Enter; $GO; wait 300; key Enter; wait 300; $GO; wait 400; shot 1; key Enter; $ASK; wait 200; type 3; shot 2; key Enter; $RUN; shot 3; $A; wait 300; shot 4; key Meta+Enter; wait 1200; shot 5; wait 1500; shot 6; wait 1500; shot 7; $GO; wait 400; shot 8; key Enter; wait 500; $GO; wait 400; shot 9; key Enter; wait 500; $GO; wait 400; shot 10; key Enter; $ASK; wait 300; type 13; key Enter; wait 500; $RUN; key Enter; $B; wait 300; shot 11; key Meta+Enter; wait 3000; shot 12; wait 4000; shot 13"
.cache/par.sh $1 $2 $3 "$S"
date
