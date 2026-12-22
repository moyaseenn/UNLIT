# waits until nobody else holds world.ts, then takes it
for i in $(seq 1 80); do node ~/Developer/unlit/tools/hold.mjs world.ts first > .cache/hold.txt 2>&1 && { cat .cache/hold.txt; exit 0; }; sleep 10; done; cat .cache/hold.txt; exit 1
