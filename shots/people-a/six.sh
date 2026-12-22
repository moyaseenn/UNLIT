#!/bin/zsh
# six pictures of the pier's people:  six.sh <folder> [zoom]
O=$1; rm -rf $O; node ~/Developer/unlit-try/shots/people-a/look.mjs $O 'landing=65-strings|0|0,1.9,14|0,1.7,0|38|1|game.world.put(game.world.lot(0).s+1)' 'close1=65-strings|0|0.6,1.2,5.5|0.6,0.85,0|35|1|game.world.put(game.world.lot(0).s-1)' 'market=65-strings|1|0,1.9,13|0,1.6,0|38|1|game.world.put(game.world.lot(1).s)' 'close2=65-strings|1|4.2,1.3,5.5|4.2,0.95,0|35|1|game.world.put(game.world.lot(1).s+2.6)' 'nets=65-strings|2|1.0,1.3,7|1.0,1.0,0|35|3|game.world.put(game.world.lot(2).s-1)' 'band=65-strings|3|-4.2,1.3,6|-4.2,0.95,0|35|1|game.world.put(game.world.lot(3).s-2.6)' 2>&1 | tail -12
cd $O && python3 - <<'PY'
from PIL import Image
import os
fs=['landing','close1','market','close2','nets','band']
s=Image.new('RGB',(1290*2,730*3),'white')
for k,f in enumerate(fs):
    if not os.path.exists(f+'.png'): continue
    im=Image.open(f+'.png').convert('RGB'); s.paste(im,((k%2)*1290,(k//2)*730))
s.resize((1935,1642)).save('all.png')
PY
date '+%H:%M:%S'
