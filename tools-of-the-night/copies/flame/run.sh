# run.sh <name> <lot id> <climb> '<program, \n between lines>' '<steps after the screen opened>'  Opens a floor with a program already written (no small game first).
cd ~/Developer/unlit-try/live/flame
code=$(printf "$4" | base64)
rm -rf .cache/s/$1; mkdir -p .cache/s/$1
node .cache/film.mjs "http://127.0.0.1:4182/?at=$2&go&full" .cache/s/$1 ${W:-1366} ${H:-768} "wait 700; eval (window.game.book.keep('$2/floor$3', atob('$code')), 1); open $2,$3; until !window.game.stage.el.classList.contains('away'); $5" 2>&1 | tail -20
