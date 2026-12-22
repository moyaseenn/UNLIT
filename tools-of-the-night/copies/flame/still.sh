# still.sh <name> <lot id> <climb> <steps after the screen opened; "shot x" writes .cache/s/<name>/x.png>  (sharp stills, DPR 2)
cd ~/Developer/unlit-try/live/flame
DPR=${DPR:-2} node .cache/film.mjs "http://127.0.0.1:4182/?at=$2&go&full" .cache/s/$1 ${W:-1366} ${H:-768} "wait 700; open $2,$3; until !window.game.stage.el.classList.contains('away'); $4" 2>&1 | tail -20
