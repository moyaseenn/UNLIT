#!/bin/zsh
# wait.sh <minutes> <file> <word> ... : waits until one of the files has a line with its word (or, with !word, no longer ends with it)
m=$1; shift; for i in $(seq 1 $((m*12))); do a=("$@"); while (( ${#a} )); do f=$a[1]; w=$a[2]; a=("${(@)a[3,-1]}"); if [[ $w == !* ]]; then tail -1 $f 2>/dev/null | grep -q "${w#!}" || { echo "$f"; exit; }; else grep -q "$w" $f 2>/dev/null && { echo "$f"; exit; }; fi; done; sleep 5; done; echo "nothing yet"
