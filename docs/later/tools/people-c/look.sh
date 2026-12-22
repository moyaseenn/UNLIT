#!/bin/zsh
# look.sh <out.png> <match|drop> <left|right> t0 t1 step [zoom] [turn] [copy] : her body part by part, no browser
cd /private/tmp/claude-501/s/257038339302/scratchpad/sim; STUB=1 node --no-warnings --import ./hook.mjs look.mjs ${9:-/Users/yaseenmo/Developer/unlit-try/live/people-c} $2 $3 cape.ppm $4 $5 $6 ${7:-1} ${8:-0} 2>&1 | tail -3 | cut -c1-200
python3 -c "
from PIL import Image; q=Image.open('cape.ppm'); k=min(1,2300/q.width); q.resize((int(q.width*k),int(q.height*k)),Image.LANCZOS).save('../$1')"
