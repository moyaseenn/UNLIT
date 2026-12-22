#!/bin/zsh
# all sixteen poses of somebody: poses.sh id out.png [aim] [dist] [more]
P=(idle talk point wave cheer work think cold walk carry lean beckon sit asleep dance startle)
L=""; for p in $P; do L="$L,$1:$p"; done
cd /Users/yaseenmo/Developer/unlit-try/people-b && node .cache/cast.mjs $2 ${L:1} dist=${4:-3.9} cell=480x480 cols=4 up=1.3 aim=${3:-0.85} ${@:5}
