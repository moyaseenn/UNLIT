#!/bin/zsh
# short clip: smoke.sh <name> <at> <seconds> <js>
S=/private/tmp/claude-501/s/257038339302/scratchpad; cd ~/Developer/unlit-try/live/attached
node tools/film.mjs "http://127.0.0.1:4182/?at=$2" $S/after/$1.mp4 1280 720 30 "$4; skip 0.6; $3" 2>&1 | tail -2
ffmpeg -y -loglevel error -i $S/after/$1.mp4 -vf "fps=1,scale=640:-1,tile=3x3" -frames:v 1 $S/after/$1.png
