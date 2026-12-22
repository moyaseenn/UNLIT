#!/bin/zsh
# .cache/street.sh <out> <poses> [extra]  the six at street size, 1 pixel = 1 pixel, cut out and shown three times as large
cd /Users/yaseenmo/Developer/unlit-try/people-a
node .cache/bench.mjs "who=nura,dov,wen,tomasz,marisol,bo&poses=$2&fine=1&gap=1.35&yaw=0.3&cz=21&cy=2.6&ay=1.2&fov=35&t=90$3" .cache/$1 1440 810 'a=' 2>&1 | grep -v triangles
python3 - $1 <<'P'
import sys
from PIL import Image
n=sys.argv[1]; a=Image.open(f'.cache/{n}-a.png'); w,h=a.size
b=a.crop((int(w/2-300),int(h/2-90),int(w/2+300),int(h/2+110))); b.resize((1800,600),Image.LANCZOS).save(f'.cache/{n}-x3.png')
P
