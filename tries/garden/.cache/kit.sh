#!/bin/bash
# paint the leaf layer again, pack it, look at the kit
cd /Users/yaseenmo/Developer/unlit-try/garden && (cd game && node tools/paint/run.ts leaf && node tools/paint/pack.ts 80) && C=.cache/pl && node .cache/see.mjs 1440 810 1 -- $C/k1-lit.png "what=plants&light=lit&eye=-4,1.6,7&look=-4.4,1.0,0" $C/k1-lit2.png "what=plants&light=lit&eye=4.4,1.8,8&look=4.4,1.9,0"
