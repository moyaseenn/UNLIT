#!/bin/zsh
cd ~/Developer/unlit-try/live/builder
rm -rf .cache/h4; mkdir -p .cache/h4
node .cache/houses2.mjs .cache/h4 --at 65-names,65-conditions --url http://127.0.0.1:4188 --size 1366x768 --calm --pages 1 --floors 1 --every 1700 --limit 400 --then .cache/then2.txt > .cache/h4.log 2>&1
date >> .cache/h4.log
