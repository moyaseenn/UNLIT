#!/bin/zsh
# Hands in what is committed, after taking in the newest game. Open pieces wait aside meanwhile and come back.   .cache/handin2.sh "what's new" [new files that stay ...]
cd ~/Developer/unlit-try/live/houses || exit 1
what="$1"; shift; n=$(date +%H%M%S); P=.cache/aside/open-$n.patch; git diff > $P; echo "aside: $P, $(wc -l < $P) lines"
for f in "$@"; do mkdir -p ".cache/aside/$n/$(dirname $f)"; mv "$f" ".cache/aside/$n/$f"; done
git diff --name-only | while read f; do git checkout -- "$f"; done
ok=1; git -c user.name=moyaseenn -c user.email=233395818+moyaseenn@users.noreply.github.com merge main --no-edit > .cache/merge.txt 2>&1 || ok=0; tail -2 .cache/merge.txt
if [ $ok = 1 ]; then rm -f .cache/ready.txt; nohup node ~/Developer/unlit/tools/ready.mjs houses "$what" > .cache/ready.txt 2>&1 &
  for i in {1..150}; do [ -f .cache/ready.txt ] && grep -q "In line\|open in your\|Nothing new\|Commit first\|Error" .cache/ready.txt && break; sleep 1; done
else echo "THE MERGE NEEDS A HAND, open pieces are still aside in $P and .cache/aside/$n:"; git status --short | grep "^UU\|^AA\|^DU\|^UD"; exit 1; fi
if [ -s $P ]; then git apply $P 2>/dev/null || { git apply --3way $P; git reset -q; }; fi
for f in "$@"; do mv ".cache/aside/$n/$f" "$f"; done; cat .cache/ready.txt; git status --short | head -20
