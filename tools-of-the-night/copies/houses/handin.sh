#!/bin/zsh
# Hands in what is committed, while pieces nobody has said yes to yet stay in the copy.   .cache/handin.sh "what's new" [new files that stay ...]
cd ~/Developer/unlit-try/live/houses; what="$1"; shift; mkdir -p .cache/aside; git diff > .cache/aside/open.patch; for f in "$@"; do mkdir -p ".cache/aside/$(dirname $f)"; mv "$f" ".cache/aside/$f"; done
git diff --name-only | while read f; do git checkout -- "$f"; done
rm -f .cache/ready.txt; nohup node ~/Developer/unlit/tools/ready.mjs houses "$what" > .cache/ready.txt 2>&1 &
for i in {1..90}; do [ -f .cache/ready.txt ] && grep -q "In line\|open in your\|Nothing new\|Commit first" .cache/ready.txt && break; sleep 1; done
[ -s .cache/aside/open.patch ] && git apply .cache/aside/open.patch; for f in "$@"; do mv ".cache/aside/$f" "$f"; done; cat .cache/ready.txt; git status --short | head
