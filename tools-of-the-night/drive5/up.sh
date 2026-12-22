#!/bin/zsh
# start my browser, wait until it's up
D=/private/tmp/claude-501/s/257038339302/scratchpad/drive5
cd $D; rm -f s.sock drive.log
nohup node $D/drive.mjs > $D/drive.log 2>&1 &
echo $! > $D/pid
for i in $(seq 1 200); do grep -q '^up' $D/drive.log 2>/dev/null && break; sleep 0.5; done
cat $D/drive.log
