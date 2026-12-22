#!/bin/bash
# every finished picture again, from what stands in my copy now
cd /Users/yaseenmo/Developer/unlit-try/garden; X="without=^port-(pot|leaf)"; V="eye=0,8.3,30&look=0,8.3,0"
W=1100 H=1400 ./.cache/tow.sh g-l0 "light=lit&noplants&$V" g-l1 "light=lit&$X&$V" g-d0 "light=dark&noplants&$V" g-d1 "light=dark&$X&$V"
./.cache/tow.sh h-l0 "light=lit&noplants&cam=game" h-l1 "light=lit&$X&cam=game" h-d0 "light=dark&noplants&cam=game" h-d1 "light=dark&$X&cam=game"
W=1920 H=1080 ./.cache/tow.sh f-w0 "light=lit&$X&cam=write&floor=0&at=-3.5" f-w0r "light=lit&$X&cam=write&floor=0&at=4" f-d0 "light=dark&$X&cam=write&floor=0&at=-3.5" f-d0r "light=dark&$X&cam=write&floor=0&at=4"
node .cache/see.mjs 1800 760 1 -- .cache/pl/kit-lit.png "what=plants&light=lit&eye=-0.2,2.7,13&look=-0.2,1.75,0" .cache/pl/kit-dark.png "what=plants&light=dark&eye=-0.2,2.7,13&look=-0.2,1.75,0"
python3 .cache/final.py
