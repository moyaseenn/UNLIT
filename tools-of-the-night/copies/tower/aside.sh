#!/bin/sh
# puts what's open in my copy into a place of its own (never the shared stash list), and brings it back: aside.sh away | back
set -e
cd ~/Developer/unlit-try/live/tower
case "$1" in
  away) W=$(git stash create "tower: open work"); [ -n "$W" ] || { echo "nothing open"; exit 0; }; git update-ref refs/tower/wip "$W"; git checkout -- $(git diff --name-only); echo "away: $W";;
  back) git stash apply "$(git rev-parse refs/tower/wip)" > .cache/t/back.log 2>&1 || echo "look: conflicts"; git reset -q; git status --short | grep -v '^??' || true;;
esac
