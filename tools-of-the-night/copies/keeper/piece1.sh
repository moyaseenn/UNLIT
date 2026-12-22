#!/bin/sh
cd /Users/yaseenmo/Developer/unlit-try/live/keeper
echo "== types $(date +%H:%M:%S)"; npx tsc --noEmit -p . 2>&1 | grep -v "^src/memory\|^tools/memory\|^  "
echo "== build $(date +%H:%M:%S)"; npm run -s build 2>&1 | tail -3
echo "== done $(date +%H:%M:%S)"
