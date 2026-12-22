#!/bin/zsh
# the whole Safe With a Temper with real keys: .cache/safe.sh <out> <w> <h> [all|<piece 1-6>]   one piece alone jumps there first
cd ~/Developer/unlit-try/live/builder
KEYS='document.querySelector(".keys").textContent'
GO="until $KEYS.includes('Go on')"
RUN="until $KEYS.includes('Run it'); wait 700"
ASK='until document.querySelector(".answer textarea")'
FAST="until $KEYS.includes('Faster')"
NEW='key Meta+a; key Backspace'
P(){ python3 .cache/typing.py < .cache/safe-$1.py; }
SAY=("" LOWER 3 7 6 "8 tens and 2" LOWER)
END="wait 400; key Enter; wait 500; $GO; wait 400"
piece(){ n=$1; echo "key Enter; wait 500; $GO; wait 400; shot a$n; key Enter; $ASK; wait 300; shot g$n; type ${SAY[$((n+1))]}; key Enter; wait 500; $RUN; $NEW; $(P $n); wait 300; shot t$n; key Meta+Enter; $FAST; film r$n,16,350; key Space; $GO; wait 400; shot c$n; $END; shot d$n"; }
one(){ n=$1; echo "eval game.book.keep('build-65-3', '#')&&0; eval game.book.keep('build-65-3/at','$((n-1))')&&0; until [...game.spots.values()].some(s=>s.id==='build-65-3'&&s.near()); $(piece $n)"; }
LAST="key Enter; wait 600; $GO; wait 500; shot l6; key Enter; wait 2600; shot e1; eval game.book.level('build-65-3'); wait 5000; shot e2"
case ${4:-all} in
all) S="until [...game.spots.values()].some(s=>s.id==='build-65-3'&&s.near()); key Enter; $GO; wait 300; shot a0; $(piece 1); $(piece 2); $(piece 3); $(piece 4); $(piece 5); $(piece 6); $LAST" ;;
6) S="$(one 6); $LAST" ;;
*) S="$(one $4)" ;;
esac
SITE=build-65-3 .cache/par.sh $1 $2 $3 "$S"
date
