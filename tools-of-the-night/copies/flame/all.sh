#!/bin/zsh
# all.sh <folder prefix> <house,house> <house,house> …: plays them to the end, two at a time in one browser, my recorder on
cd ~/Developer/unlit-try/live/flame; P=$1; shift; n=0
for q in "$@"; do n=$((n+1)); TELL=1 node .cache/ten.mjs .cache/$P$n --at $q --url http://127.0.0.1:4182 --with .cache/glim-all.js --calm --pages 1 --limit 420 --size ${S:-1366x768} > .cache/$P$n.txt 2>&1; echo "$P$n $q"; grep -v "^[0-9.]* \[" .cache/$P$n.txt | tail -5 | cut -c1-250; done
