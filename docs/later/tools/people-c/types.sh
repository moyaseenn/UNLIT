#!/bin/zsh
# types.sh : checks my copy, shows only what's wrong in the game itself
cd /Users/yaseenmo/Developer/unlit-try/live/people-c && node_modules/.bin/tsc --noEmit -p . > /private/tmp/claude-501/s/257038339302/scratchpad/types.log 2>&1; grep "^src" /private/tmp/claude-501/s/257038339302/scratchpad/types.log | grep -v "^src/memory/doors.ts" | head -12; echo "types looked at"
