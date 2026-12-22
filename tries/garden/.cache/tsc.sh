#!/bin/bash
# type check of what I wrote, with the project's own strict settings
cd /Users/yaseenmo/Developer/unlit-try/garden && cat > .cache/tsconfig.game.json <<'J'
{ "extends": "../tsconfig.json", "compilerOptions": { "noEmit": true, "allowImportingTsExtensions": true, "types": ["vite/client", "node"] }, "include": ["../game/src/world/plants.ts", "../game/src/render/paint/leaves.ts", "../game/tools/paint/leaves.ts", "../game/dev/paint-plants.ts", "../game/dev/paint-tower.ts", "../tower/tower/src/plants.ts", "../game/src/world/make.ts"] }
J
node_modules/.bin/tsc -p .cache/tsconfig.game.json | grep -v "^ " | grep -v "tower/house/\|tower/tower/src/\(kit\|tower\|forms\|ideas\)" | head -${1:-30}
