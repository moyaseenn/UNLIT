#!/bin/zsh
# go.sh "<pieces to repaint, or - for all, or none>" x0 y0 x1 y1 zoom out [side|over] [mode]
S=/private/tmp/claude-501/s/257038339302/scratchpad; cd /Users/yaseenmo/Developer/unlit-try/art-b/practice/make || exit 1
if [[ "$1" == "-" ]]; then python3 paint.py || exit 1; elif [[ "$1" != "none" ]]; then python3 paint.py ${=1} || exit 1; fi
cd ../.. ; node practice/shoot.mjs $S/p1.png ${9:-full} 1 || exit 1
cd $S; python3 cmp.py p1.png $2 $3 $4 $5 $6 $7 ${8:-side}
