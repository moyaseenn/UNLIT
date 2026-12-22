#!/bin/zsh
# how the parrot talks: .cache/voice.sh <out> <w> <h>
cd ~/Developer/unlit-try/live/builder
GO='until document.querySelector(".keys").textContent.includes("Go on")'
RUN='until document.querySelector(".keys").textContent.includes("Run it"); wait 700'
ASK='until document.querySelector(".answer textarea")'
T(){ python3 .cache/typing.py; }
A=$(printf 'print("SQUAWK!")\nprint(biscuits)\nprint("Good evening, and mind the step.")' | T)
B=$(printf 'mood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("Look the other way, please.")' | T)
S="key Enter; $GO; wait 300; key Enter; wait 300; $GO; wait 400; key Enter; $ASK; wait 200; type 3; key Enter; $RUN; $A; key Meta+Enter; film v,75,160; $GO; wait 200; shot z1; wait 400; key Enter; wait 500; $GO; wait 400; key Enter; wait 500; $GO; wait 400; key Enter; $ASK; wait 300; type 13; key Enter; wait 500; $RUN; key Enter; $B; key Meta+Enter; wait 1500; key Space; film q,60,120; $GO; wait 300; shot z2"
.cache/par.sh $1 $2 $3 "$S"
date
