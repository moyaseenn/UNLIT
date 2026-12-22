#!/bin/zsh
# plays islands one after the other in a copy of the newest packed file
S=/private/tmp/claude-501/s/257038339302/scratchpad
cd /Users/yaseenmo/Developer/unlit-try/live/watcher
for island in $@; do
  cp /Users/yaseenmo/Developer/unlit/dist/UNLIT.html $S/pack-$island.html
  book=$S/book2/answers.json; [ -s $book ] || book=$S/book/answers.json
  echo "== $island $(date +%H:%M:%S) $book $(ls -la $S/pack-$island.html | awk '{print $5}')" >> $S/islands.log
  node tools/watch/houses.mjs $S/i-$island --island $island --pages 3 --limit 320 --url file://$S/pack-$island.html --answers $book > $S/i-$island.log 2>&1
  echo "== $island done $(date +%H:%M:%S): $(tail -1 $S/i-$island.log)" >> $S/islands.log
done
