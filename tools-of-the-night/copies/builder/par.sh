#!/bin/zsh
# .cache/par.sh <out> <w> <h> '<steps after standing at the cage>'   BASE=file:///Users/yaseenmo/Developer/unlit/dist/UNLIT.html plays the packed file; <out> may be a whole path
#   Q='&more' adds to the address
cd ~/Developer/unlit-try/live/builder
L="game.world.lot(game.world.island.lots.findIndex(l=>l.id==='${SITE:-build-65-1}'))"
OUT=".cache/$1"; case "$1" in /*) OUT="$1";; esac
node .cache/play.mjs "${BASE:-http://127.0.0.1:4188/}?at=${SITE:-build-65-1}&full${Q:-}" "$OUT" $2 $3 "until window.game && game.world && game.world.island && game.world.lot; wait 1200; eval game.world.put($L.s-0.6)&&0; wait 900; $4"
