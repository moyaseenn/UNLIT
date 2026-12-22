#!/bin/zsh
# .cache/poses.sh <who> <cz> <ay> <gap> [extra]   all sixteen poses in one picture
cd /Users/yaseenmo/Developer/unlit-try/people-a
w=$1; cz=$2; ay=$3; gap=$4; ex=$5
node .cache/bench.mjs "who=$w&poses=idle,talk,point,wave,cheer,work,cold,think&gap=$gap&yaw=0.3&cz=$cz&cy=1.0&ay=$ay&t=90$ex" .cache/p1-$w 1700 520 'a=' 2>&1 | grep -v triangles &
node .cache/bench.mjs "who=$w&poses=walk,dance,startle,carry,lean,sit,asleep,beckon&gap=$gap&yaw=0.3&cz=$cz&cy=1.0&ay=$ay&t=40&pace=0.01$ex" .cache/p2-$w 1700 520 'a=' 2>&1 | grep -v triangles &
wait
python3 - $w <<'P'
import sys
from PIL import Image
w=sys.argv[1]; a=Image.open(f'.cache/p1-{w}-a.png'); b=Image.open(f'.cache/p2-{w}-a.png'); o=Image.new('RGB',(a.width,a.height+b.height)); o.paste(a,(0,0)); o.paste(b,(0,a.height)); o.save(f'.cache/p-{w}.png')
P
