#!/bin/sh
# Fetches the real renderer (engine's copy) and the real Radio Tower (tower's copy) into real/, so that gull and cat are tried in the game's own picture and nobody's half-saved file breaks it.
# If the new state doesn't draw (somebody is in the middle of something), the last good one stays.
#   sh tools/people/real.sh        then reload the page
cd "$(dirname "$0")/../.." || exit 1
ALL=/Users/yaseenmo/Developer/unlit-try
mkdir -p real && echo '*' > real/.gitignore
rm -rf real.last && cp -R real real.last && echo '*' > real.last/.gitignore
rsync -a --delete $ALL/engine/src/ real/engine/src/
rsync -a --delete $ALL/engine/dev/ real/engine/dev/
rsync -a --delete $ALL/tower/tower/ real/tower/tower/
rsync -a --delete $ALL/tower/house/src/ real/tower/house/src/
# the bench reads the tower's paint from its live file, ours stays with the copy
sed -i '' "s#/@fs$ALL/tower/tower/src/paint.ts#/@fs$ALL/people-c/real/tower/tower/src/paint.ts#" real/engine/dev/paint-tower.ts
# what living bodies need in it, until engine has taken it in
node tools/people/for-engine.mjs real/engine --loose
sleep 1; echo '{ "page": "where=tower", "size": [320, 240], "shots": [{ "out": "/dev/null", "t": 1 }] }' > real/smoke.json
if node tools/people/animals.mjs real/smoke.json 2>&1 | tee real/smoke.txt | grep -q -i 'error'; then echo "it doesn't draw right now, the last good one stays:"; grep -i -m3 error real/smoke.txt | cut -c1-300; if [ "$1" != --keep ]; then rsync -a --delete real.last/ real/; fi; else cat real/smoke.txt; fi
date '+fetched %H:%M'
