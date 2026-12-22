cd ~/Developer/unlit; n=$(wc -l < .cache/land.log)
while [ "$(wc -l < .cache/land.log)" -le "$n" ] && [ "$(ls .cache/queue | grep -c json)" -gt 0 ]; do sleep 0.3; done
kill $(cat .cache/land.pid) 2>/dev/null; sleep 0.5
nohup node tools/land.mjs >> .cache/land.log 2>&1 &
echo $! > .cache/land.pid; echo "relaunched $(cat .cache/land.pid) $(date)"
