#!/bin/zsh
# (re)starts only my own server on 4188
cd ~/Developer/unlit-try/live/builder
[[ -f .cache/server.pid ]] && P=$(cut -d' ' -f2 .cache/server.pid) && ps -p $P -o command= | grep -q "port 4188" && kill $P && sleep 0.4
(nohup node node_modules/vite/bin/vite.js --config .cache/vite.dev.ts --host 127.0.0.1 --port 4188 --strictPort > .cache/server.log 2>&1 & echo "server $!" > .cache/server.pid)
for i in {1..60}; do curl -s -o /dev/null http://127.0.0.1:4188/ && echo "up after $i" && exit 0; sleep 0.25; done; tail -5 .cache/server.log
