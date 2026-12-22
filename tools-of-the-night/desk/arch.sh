#!/bin/bash
# paint the arch again and put four close-ups of hers and ours on one sheet
cd /Users/yaseenmo/Developer/unlit-try/art-a; S=/private/tmp/claude-501/s/257038339302/scratchpad
node house/src/sheets.ts ring post ringbolt || exit 1
node house/tools/beside.mjs near paint 130 340 210 130 $S/b1.png >/dev/null & node house/tools/beside.mjs near paint 330 340 210 160 $S/b2.png >/dev/null & node house/tools/beside.mjs near paint 130 460 210 170 $S/b3.png >/dev/null & node house/tools/beside.mjs near paint 400 480 140 170 $S/b4.png > /dev/null & wait
cd $S; python3 - <<'P'
from PIL import Image
a=[Image.open('b%d.png'%i) for i in (1,2,3,4)]
o=Image.new('RGB',(1272*2+12, 480+12+510),(255,0,255)); o.paste(a[0],(0,0)); o.paste(a[1],(1284,0)); o.paste(a[2],(0,492)); o.paste(a[3],(1284,492)); o.save('b.png')
P
