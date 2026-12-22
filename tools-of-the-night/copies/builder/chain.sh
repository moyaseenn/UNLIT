#!/bin/zsh
# waits until my test of mistakes is over, then plays two ordinary houses with a picture every second and a half
cd ~/Developer/unlit-try/live/builder
while pgrep -f "play.mjs http://127.0.0.1:4188" > /dev/null; do sleep 2; done
rm -rf .cache/h2; mkdir -p .cache/h2
node .cache/houses2.mjs .cache/h2 --at 65-names,65-conditions --url http://127.0.0.1:4188 --size 1366x768 --calm --pages 1 --floors 2 --every 1500 --limit 400 > .cache/h2.log 2>&1
date >> .cache/h2.log
