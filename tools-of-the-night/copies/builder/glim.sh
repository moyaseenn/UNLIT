#!/bin/zsh
# the Parrot's third piece from a saved state, up to Glim's "You said 4, and 4 is what came": .cache/glim.sh <out> <w> <h>   prints what is taken and where the paper lies
cd ~/Developer/unlit-try/live/builder
GO='until document.querySelector(".keys").textContent.includes("Go on")'
RUN='until document.querySelector(".keys").textContent.includes("Run it"); wait 700'
ASK='until document.querySelector(".answer textarea")'
FAST='until document.querySelector(".keys").textContent.includes("Faster"); wait 200; key Space'
T(){ python3 .cache/typing.py; }
AB='print("SQUAWK!")\nprint(biscuits)\nmood = hours * 2 - biscuits\nif mood >= 12:\n    print("You look rested. Suspicious.")\nelif mood >= 6:\n    print("You will do.")\nelif mood >= 0:\n    print("I have seen better evenings.")\nelse:\n    print("Look the other way, please.")'
C=$(printf 'if rain and hours < 6:\n    print("Bed. Take the umbrella.")\nelif rain:\n    print("Take the umbrella.")\nelse:\n    print("Go and look at the boats.")' | T)
KEEP=$(python3 -I - "$AB" <<'P'
import sys,json
print("eval (game.book.keep('build-65-1', %s), game.book.keep('build-65-1/at', '2'), 0)" % json.dumps(sys.argv[1].replace('\\n','\n')).replace(';',','))
P
)
LOOK='eval ((r,q,k,l,g)=>({whole:g.whole, u:g.plan.u, taken:g.taken().map(r), sign:r(g.plan.sign), text:r(g.plan.text), glim:r(g.glim.lies), listening:g.listening, ownerUp:g.owner.up, feet:q([k.x,k.y,k.z]), think:q([k.x+0.97,k.y+1.25,k.z]), light:q([l.x,l.y,l.z]), face:game.world.body.face}))(o=>o&&["x0","y0","x1","y1"].map(k=>Math.round(o[k])).join(" "), p=>(s=>Math.round(s.x)+" "+Math.round(s.y))(game.world.project(p)), game.world.kid.group.position, game.world.kid.light, game.stage)'
S="$KEEP; wait 600; key Enter; $GO; wait 400; shot a3; key Enter; $ASK; wait 300; type 4; key Enter; wait 500; $RUN; key Meta+ArrowDown; key Enter; key Backspace; $C; wait 300; shot t3; $LOOK; key Meta+Enter; $FAST; $GO; wait 500; shot c3; $LOOK; wait 2500; shot c3b; $LOOK"
.cache/par.sh $1 $2 $3 "$S"
date
