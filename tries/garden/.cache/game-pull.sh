#!/bin/bash
# my own copy of the renderer and the tower, so that nobody's page breaks while I add plants
E=/Users/yaseenmo/Developer/unlit-try/engine T=/Users/yaseenmo/Developer/unlit-try/tower/tower G=/Users/yaseenmo/Developer/unlit-try/garden
mkdir -p $G/game/src $G/game/dev $G/game/tools $G/game/.cache $G/tower
rsync -a --delete --exclude 'world/plants.ts' --exclude 'render/paint/leaves.ts' --exclude 'render/paint/strips.webp' $E/src/ $G/game/src/
rsync -a --exclude 'plants*' $E/dev/ $G/game/dev/
rsync -a --exclude 'leaves.ts' $E/tools/paint/ $G/game/tools/paint/
rsync -a --exclude 'src/plants.ts' $T/ $G/tower/tower/
rsync -a $E/.cache/paint/ $G/game/.cache/paint/
[ -f $G/game/src/render/paint/strips.webp ] || cp $E/src/render/paint/strips.webp $G/game/src/render/paint/strips.webp
mkdir -p $G/tower/house && rsync -a /Users/yaseenmo/Developer/unlit-try/tower/house/src/ $G/tower/house/src/
mkdir -p $G/game/.cache/tower && echo "export { tower } from '../../dev/paint-tower'" > $G/game/.cache/tower/paint-mine.ts
