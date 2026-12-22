#!/bin/bash
# newtree.sh <name> <port>: a worktree of UNLIT at today's main with a snapshot of what isn't committed yet, and its own bench server.
set -e
M=~/Developer/unlit; T=~/Developer/unlit-try/$1; P=$2
git -C $M worktree add --detach $T HEAD >/dev/null
ln -s $M/node_modules $T/node_modules; rm -rf $T/public; ln -s $M/public $T/public
for d in src/audio src/play src/net src/comma src/memory src/content/deck src/content/puzzles src/engine/explain src/engine/git src/engine/java src/engine/python tools/host.mjs; do [ -e $M/$d ] && rm -rf $T/$d && cp -R $M/$d $T/$d; done
for f in ASKS.md TEAM.md ART.md LOOK.md pictures; do rm -rf $T/docs/$f; ln -s $M/docs/$f $T/docs/$f; done
mkdir -p $T/.cache; cp $M/.cache/play.mjs $M/.cache/sheet.py $T/.cache/ 2>/dev/null || true
cd $T; git update-index --skip-worktree docs/ASKS.md docs/TEAM.md docs/ART.md docs/LOOK.md
nohup node node_modules/vite/bin/vite.js --config dev/bench.config.ts --host 127.0.0.1 --port $P --strictPort > .cache/dev.log 2>&1 &
echo $! > $T/.cache/dev.pid
for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:$P/ && break; sleep 0.5; done
echo "$1 on $P, pid $(cat $T/.cache/dev.pid)"; tail -2 $T/.cache/dev.log; git -C $T status --short | head
