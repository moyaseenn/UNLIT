#!/bin/bash
# two cameras of the ivy for one version: .cache/shoot.sh name
cd /Users/yaseenmo/Developer/unlit-try/garden
W=1100 H=1400 ./.cache/tow.sh "$1-far" "light=lit&without=^port-(pot|leaf)&eye=0,8.3,30&look=0,8.3,0"
W=900 H=1000 ./.cache/tow.sh "$1-near" "light=lit&without=^port-(pot|leaf)&eye=-4.3,4.9,9.5&look=-4.3,4.9,0"
node .cache/prices.mjs tower | grep "vine\|together" | cut -c1-150
