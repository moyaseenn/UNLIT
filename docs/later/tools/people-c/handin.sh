#!/bin/zsh
# handin.sh <log> "<line>" : puts what isn't committed aside, brings in main, looks at the types, hands in HEAD, waits until it stands in line, and brings back exactly what it put aside
cd /Users/yaseenmo/Developer/unlit-try/live/people-c || exit 1
S=/private/tmp/claude-501/s/257038339302/scratchpad; rm -f $1
pgrep -f "tools/paint/town.mjs" > /dev/null && { echo "somebody is still painting into this copy"; exit 1; }
MINE=""; if [[ -n "$(git status --porcelain --untracked-files=no)" ]]; then before=$(git rev-parse -q --verify refs/stash); git stash push -q -m "people C, handing in" || { echo "couldn't put it aside, nothing done"; exit 1; }; MINE=$(git rev-parse -q --verify refs/stash); [[ "$MINE" == "$before" ]] && { echo "nothing was put aside, stopped"; exit 1; }; fi
back() { [[ -z "$MINE" ]] && return; [[ "$(git rev-parse -q --verify refs/stash)" == "$MINE" ]] && git stash pop -q && echo "brought back" || echo "my stash $MINE isn't on top any more, bring it back by hand"; }
[[ -n "$(git status --porcelain --untracked-files=no)" ]] && { echo "the copy isn't clean"; back; exit 1; }
git merge -q --no-edit main || { echo "main doesn't go in by itself"; git merge --abort; back; exit 1; }
T=$($S/types.sh 2>&1); echo "$T"; [[ "$T" == "types looked at" ]] || { back; echo "types are wrong, nothing handed in"; exit 1; }
nohup node /Users/yaseenmo/Developer/unlit/tools/ready.mjs people-c "$2" > $1 2>&1 &
for i in {1..90}; do sleep 2; grep -q "In line\|not \|M src\|M public" $1 && break; done
head -3 $1 | cut -c1-200; back
