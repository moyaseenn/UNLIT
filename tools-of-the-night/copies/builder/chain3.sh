#!/bin/zsh
cd ~/Developer/unlit-try/live/builder
node .cache/houses2.mjs .cache/h3 --at 65-names,65-conditions --url http://127.0.0.1:4188 --size 1366x768 --calm --pages 1 --floors 1 --every 1700 --limit 400 --then .cache/then1.txt > .cache/h3.log 2>&1
date >> .cache/h3.log
