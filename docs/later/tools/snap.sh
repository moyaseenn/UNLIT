#!/bin/zsh
# A picture of my copy that the server gives out, so I can go on writing while a walk is running. zsh .cache/snap.sh (never while a walk runs)
cd ~/Developer/unlit-try/live/deep-one
rsync -a --delete src/ .cache/snap/src/; rsync -a --delete dev/ .cache/snap/dev/; cp index.html package.json tsconfig.json .cache/snap/
ln -sfn $PWD/public .cache/snap/public; ln -sfn $PWD/node_modules .cache/snap/node_modules
echo "snapshot of $(git log -1 --format=%h) and what is not saved yet, $(date '+%-I:%M %p')"
