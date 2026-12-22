#!/bin/bash
# The lead's run over the islands nobody played yet in the real game, slowly in the background.
cd ~/Developer/unlit; O=~/Developer/unlit-try/shots/watcher
for i in foxwick cogwick dawnwick starwick deepwick; do
  nice -n 15 node tools/watch/houses.mjs $O/houses-$i --island $i --pages 2 --limit 420 > $O/houses-$i.log 2>&1
  echo "$(date '+%H:%M') $i: $(grep -m1 'houses light all four' $O/houses-$i/list.md)" >> $O/islands.log
done
