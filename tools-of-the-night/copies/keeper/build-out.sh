#!/bin/sh
# packs into a folder of its own and swaps the finished file in at once, so a game that opens in the meantime never finds half of it
cd "$(dirname "$0")/.." && node node_modules/vite/bin/vite.js build --outDir .cache/out --emptyOutDir >/dev/null 2>&1 && node .cache/pack-out.mjs | tail -1 && cp .cache/out/UNLIT.html dist/.next.html && mv dist/.next.html dist/UNLIT.html && date +%H:%M:%S
