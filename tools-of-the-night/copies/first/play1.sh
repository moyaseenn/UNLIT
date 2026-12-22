# zsh .cache/play1.sh <out> <w> <h> <what to film after "Climb it" has been pressed>: the first program of the tower with real keys, from the street
O=/private/tmp/claude-501/s/257038339302/scratchpad/first/$1; rm -rf $O; mkdir -p $O
KEYS='document.querySelector(".keys")?.textContent.includes'
node ~/Developer/unlit-try/live/lead/.cache/film.mjs "http://127.0.0.1:4180/?at=65-strings&full&film" $O/a $2 $3 "tick:200,down:ArrowRight,each:6:9:h,up:ArrowRight,each:8:14:i,key:Enter,till:$KEYS(\"Go on\"):900,tick:60,shot:j0,key:Enter,tick:60,till:$KEYS(\"Go on\"):900,tick:60,key:Enter,till:$KEYS(\"Light it\"):900,tick:30,type:HELLO,tick:30,shot:m,key:Enter,till:$KEYS(\"Climb it\"):3000,tick:60,shot:n,key:Enter,$4" 2>&1 | tail -12
