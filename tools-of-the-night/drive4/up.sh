#!/bin/bash
# up.sh: start my browser (profile stays), wait until it answers
D=/private/tmp/claude-501/s/257038339302/scratchpad/drive4
rm -f $D/${NAME:-a}.sock
cd $D && nohup node $D/drive.mjs > $D/${NAME:-a}.log 2>&1 &
for i in $(seq 1 240); do sleep 0.5; [ -S /private/tmp/claude-501/s/257038339302/scratchpad/drive4/${NAME:-a}.sock ] && { echo "up after $i halves"; exit 0; }; done
echo "not up"; cat /private/tmp/claude-501/s/257038339302/scratchpad/drive4/${NAME:-a}.log
