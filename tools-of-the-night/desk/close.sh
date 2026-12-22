#!/bin/bash
# close.sh <prefix>: pull the newest house into people-b, paint it, photograph it from her four places, lay six close-ups side by side (hers left) in <prefix>1..3.jpg
S=/private/tmp/claude-501/s/257038339302/scratchpad; P=$1
cd ~/Developer/unlit-try/people-b && node ../table/sync.mjs pull 2>&1 | tail -1 && node house/src/sheets.ts 2>&1 | tail -1 && python3 ../table/blind/round.py shoot ~/Developer/unlit-try/people-b ~/Developer/unlit-try/table/blind/ours-now >/dev/null && python3 - "$S/$P" <<'P2'
import sys
from PIL import Image
P='/Users/yaseenmo/Developer/unlit/docs/pictures'; N='/Users/yaseenmo/Developer/unlit-try/table/blind/ours-now'
H={9:'teapot-9-close-up-door-and-fence',10:'teapot-10-close-up-door-and-spout',11:'teapot-11-close-up-straight-on',14:'teapot-14-from-above-front-bigger'}
h={v:Image.open(f'{P}/{n}.webp').convert('RGB') for v,n in H.items()}; o={v:Image.open(f'{N}/{v}.png').convert('RGB') for v in H}
C=[(10,(250,500,900,1020)),(9,(700,520,1250,960)),(9,(130,640,830,1200)),(14,(150,180,850,740)),(11,(480,120,1080,600)),(10,(880,140,1420,572))]
for k in range(3):
    rows=[]
    for v,b in C[2*k:2*k+2]:
        a,c=h[v].crop(b),o[v].crop(b); w=747; f=w/a.width; a,c=[i.resize((w,int(i.height*f)),Image.LANCZOS) for i in (a,c)]; r=Image.new('RGB',(1500,a.height),(255,255,255)); r.paste(a,(0,0)); r.paste(c,(753,0)); rows.append(r)
    s=Image.new('RGB',(1500,sum(r.height+6 for r in rows)-6)); y=0
    for r in rows: s.paste(r,(0,y)); y+=r.height+6
    s.save(f'{sys.argv[1]}{k+1}.jpg',quality=88)
P2
date
