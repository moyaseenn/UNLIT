#!/bin/bash
# One look at every awake helper's copy: last commit, how many files are open, the newest file, the newest picture
cd ~/Developer/unlit-try/live
for n in "$@"; do
  [ -d "$n" ] || continue; cd "$n"
  c=$(git log -1 --format='%cd %s' --date=format:'%H:%M' | cut -c1-90); d=$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')
  f=$(git status --porcelain 2>/dev/null | awk '{print $2}' | xargs -I{} stat -f '%Sm {}' -t '%H:%M' {} 2>/dev/null | sort | tail -1)
  b=$(git rev-list --count HEAD..main 2>/dev/null); a=$(git rev-list --count main..HEAD 2>/dev/null)
  echo "$n: last commit $c | $a ahead, $b behind | open files $d, newest $f"; cd ..
done
