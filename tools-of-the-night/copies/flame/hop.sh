# hop.sh <name> <lot id> <climb> <steps after the screen opened, start with roll, end with cut>
cd ~/Developer/unlit-try/live/flame
node .cache/film.mjs "http://127.0.0.1:4182/?at=$2&go&full" .cache/s/$1 1366 768 "wait 700; open $2,$3; until !window.game.stage.el.classList.contains('away'); $4" 2>&1 | tail -20
