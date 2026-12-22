#!/bin/bash
# pairs.sh <port of a bench that shows the tower> <out.jpg> : six details of her house (left) beside the same thing on our Radio Tower (right), same size of picture.
# metal · wood · worn paint · stone · shade on a wall · calm places. For looking only, never in the game.
set -e
D=$(mktemp -d /tmp/pairs.XXXX); cd ~/Developer/unlit; PORT=$1 node .cache/tower-shots.mjs $D lit 'without=^gull' > /dev/null 2>&1 || true
python3 - "$D" "$2" <<'P'
import sys,os
from PIL import Image,ImageDraw
D,out=sys.argv[1:3]; P=os.path.expanduser('~/Developer/unlit/docs/pictures/')
her={n:Image.open(P+[x for x in os.listdir(P) if x.startswith(f'teapot-{n}-')][0]).convert('RGB') for n in(9,10,11)}
our={n:Image.open(f'{D}/lit-{n}.png').convert('RGB') for n in('door','keys','top')}
rows=[('metal',10,(900,120),'top',(200,60)),('wood',11,(500,200),'keys',(60,160)),('worn paint',9,(780,760),'door',(200,560)),('stone',11,(470,800),'door',(860,800)),('shade on a wall',10,(560,340),'keys',(520,280)),('calm places',10,(800,700),'door',(660,380))]
W=400; s=Image.new('RGB',(4*W+30,3*(W+26)),(255,255,255)); d=ImageDraw.Draw(s)
for i,(name,h,a,o,b) in enumerate(rows):
    x=(i%2)*(2*W+20); y=(i//2)*(W+26); d.text((x+4,y+6),f'{name}: hers left, ours right',fill=(0,0,0))
    s.paste(her[h].crop((*a,a[0]+480,a[1]+480)).resize((W,W),Image.LANCZOS),(x,y+24)); s.paste(our[o].crop((*b,b[0]+480,b[1]+480)).resize((W,W),Image.LANCZOS),(x+W+5,y+24))
s.save(out,quality=92)
P
echo "$2"
