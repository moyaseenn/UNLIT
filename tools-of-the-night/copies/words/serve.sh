#!/bin/bash
# my own server for this copy on 4196. It only ever stops the pid it wrote itself.
cd ~/Developer/unlit-try/live/words
if [ -f .cache/words.pid ]; then P=$(cat .cache/words.pid); if [ "${P:-0}" -gt 100 ]; then kill "$P" 2>/dev/null; sleep 0.6; fi; fi
nohup node node_modules/vite/bin/vite.js --config .cache/vite.words.ts --host 127.0.0.1 --port 4196 --strictPort > .cache/words.log 2>&1 &
echo $! > .cache/words.pid
for i in $(seq 1 60); do curl -s -o /dev/null http://127.0.0.1:4196/ && break; sleep 0.25; done
tail -2 .cache/words.log
