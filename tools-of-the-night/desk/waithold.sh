#!/bin/zsh
# waits until world.ts is free, takes it, and says so
for i in {1..80}; do o=$(node /Users/yaseenmo/Developer/unlit/tools/hold.mjs world.ts people-c 2>&1); r=$?; if [ $r -eq 0 ]; then echo "HAVE IT: $o"; date; exit 0; fi; sleep 20; done; echo "still not free: $o"
