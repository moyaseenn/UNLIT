#!/bin/bash
# My table, brought up to date: engine's newest renderer, art A's newest strips, then mine on top. Run it whenever one of them has moved on.
set -e
cd ~/Developer/unlit-try/paint-cloth; K=$(mktemp -d /private/tmp/claude-501/s/257038339302/scratchpad/keep.XXXX); cp tools/paint/cloth.ts src/render/paint/colours.ts $K/
rsync -a ../engine/src/ src/; rsync -a ../engine/dev/ dev/; rsync -a --exclude strips.ts ../engine/tools/paint/ tools/paint/
grep -q "from './cloth.ts'" ../engine/tools/paint/strips.ts || cp ../engine/tools/paint/strips.ts tools/paint/strips.ts
node ../art-a/for-engine/apply.mjs ~/Developer/unlit-try/paint-cloth
cp $K/cloth.ts tools/paint/cloth.ts
# my own colour families win over engine's, as long as they aren't in there
node -e "const fs=require('fs'),a=fs.readFileSync('$K/colours.ts','utf8');let b=fs.readFileSync('src/render/paint/colours.ts','utf8');for(const n of ['hemp','leather']){const r=new RegExp('  '+n+': \\\\[[^\\\\]]*\\\\]'),m=a.match(r);if(m)b=b.replace(r,m[0])}fs.writeFileSync('src/render/paint/colours.ts',b)"
node for-engine/apply.mjs ~/Developer/unlit-try/paint-cloth
sed -i '' 's#/unlit-try/[a-z-]*/house/frozen/tower/src/paint.ts#/unlit-try/paint-cloth/house/frozen/tower/src/paint.ts#' dev/paint-tower.ts
node tools/paint/run.ts && node tools/paint/pack.ts 80
