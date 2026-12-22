#!/bin/zsh
# after the two ordinary houses, the second test of mistakes
cd ~/Developer/unlit-try/live/builder
while pgrep -f "builder.*houses2.mjs|\.cache/houses2.mjs" > /dev/null; do sleep 2; done
.cache/edge2.sh k 1366 768 > .cache/edge2.log 2>&1
