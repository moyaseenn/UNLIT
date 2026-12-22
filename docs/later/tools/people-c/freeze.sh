#!/bin/zsh
# freeze.sh [commit] : puts my copy as it is right now (or as it was at a commit) into frozen/, which is what port 4194 shows. So I can go on working while a test waits in line.
S=/private/tmp/claude-501/s/257038339302/scratchpad; A=/Users/yaseenmo/Developer/unlit-try/live/people-c; F=$S/frozen; mkdir -p $F
if [[ -n "$1" ]]; then rm -rf $S/thaw; mkdir -p $S/thaw; git -C $A archive "$1" src dev public index.html package.json tsconfig.json tools | tar -x -C $S/thaw; FROM=$S/thaw; else FROM=$A; fi
for d in src dev public tools; do rsync -a --checksum --delete --exclude .cache $FROM/$d/ $F/$d/; done; cp $FROM/index.html $FROM/package.json $FROM/tsconfig.json $F/; ln -sfn /Users/yaseenmo/Developer/unlit/node_modules $F/node_modules
echo "frozen: ${1:-my copy as it is}"
