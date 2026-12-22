# walk.sh <name> <lot id> '<steps>'  On the street with a sharp picture (DPR 2)
cd ~/Developer/unlit-try/live/flame
rm -rf .cache/s/$1; mkdir -p .cache/s/$1
DPR=${DPR:-2} node .cache/film.mjs "http://127.0.0.1:4182/?at=$2&go&full" .cache/s/$1 ${W:-1366} ${H:-768} "$3" 2>&1 | tail -20
