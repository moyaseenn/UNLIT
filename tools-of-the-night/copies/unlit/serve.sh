#!/bin/bash
# restarts my bench server on 4176 (only ever kills the pid it wrote itself)
cd ~/Developer/unlit
if [ -f .cache/dev.pid ]; then P=$(cat .cache/dev.pid); if [ "${P:-0}" -gt 100 ]; then kill "$P" 2>/dev/null; sleep 1; fi; fi
nohup node node_modules/vite/bin/vite.js --config .cache/vite.dev.ts --host 127.0.0.1 --port 4176 --strictPort > .cache/dev.log 2>&1 &
echo $! > .cache/dev.pid
for i in $(seq 1 40); do curl -s -o /dev/null http://127.0.0.1:4176/ && break; sleep 0.25; done
cat .cache/dev.pid; tail -3 .cache/dev.log
