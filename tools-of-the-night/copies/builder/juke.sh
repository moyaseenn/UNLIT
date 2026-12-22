#!/bin/zsh
# the whole Jukebox With an Undo with real keys: .cache/juke.sh <out> <w> <h> [all|<piece 1-7>|<from>-<to>]   anything but all jumps there first
cd ~/Developer/unlit-try/live/builder
KEYS='document.querySelector(".keys").textContent'
GO="until $KEYS.includes('Go on')"
RUN="until $KEYS.includes('Run it'); wait 700"
ASK='until document.querySelector(".answer textarea")'
FAST="until $KEYS.includes('Faster')"
NEW='key Meta+a; key Backspace'
P(){ python3 .cache/typing.py < .cache/juke-$1.py; }
SAY=("" "1:05" "1" "3:04" "last tram" "3" "2" "last tram")
END="wait 400; key Enter; wait 500; $GO; wait 400"
piece(){ n=$1; echo "key Enter; wait 500; $GO; wait 400; shot a$n; key Enter; $ASK; wait 300; shot g$n; type ${SAY[$((n+1))]}; key Enter; wait 500; $RUN; $NEW; $([ $n -lt 5 ] && P $n || echo "paste .cache/juke-$n.py"); wait 300; shot t$n; key Meta+Enter; $FAST; film r$n,16,350; key Space; $GO; wait 400; shot c$n; $END; shot d$n"; }
jump(){ n=$1; echo "eval game.book.keep('build-65-4', '#')&&0; eval game.book.keep('build-65-4/at','$((n-1))')&&0; until [...game.spots.values()].some(s=>s.id==='build-65-4'&&s.near())"; }
LAST="key Enter; wait 600; $GO; wait 500; shot l; key Enter; wait 2600; shot e1; eval game.book.level('build-65-4'); wait 6000; shot e2; $TOY"
I="game.world.island.lots.findIndex(l=>l.id==='build-65-4')"; L="game.world.lot($I)"
# out in the street with its own program: walk away and back, then hang up other songs twice
TOY="until !document.querySelector('.stage.open')||1; wait 1500; eval game.world.put($L.s-9)&&0; pass 900; eval game.world.put($L.s+0.2)&&0; film v,14,600; eval game.world.put($L.s+2.6)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-4 songs'&&s.near()); pass 500; shot p0; key Enter; film p,30,600; key Enter; film q,24,600"
W=${4:-all}
case $W in
all) S="until [...game.spots.values()].some(s=>s.id==='build-65-4'&&s.near()); key Enter; $GO; wait 300; shot a0"; for n in 1 2 3 4 5 6 7; do S="$S; $(piece $n)"; done; S="$S; $LAST" ;;
*-*) S="$(jump ${W%-*})"; for n in {${W%-*}..${W#*-}}; do S="$S; $(piece $n)"; done; [ ${W#*-} = 7 ] && S="$S; $LAST" ;;
7) S="$(jump 7); $(piece 7); $LAST" ;;
*) S="$(jump $W); $(piece $W)" ;;
esac
SITE=build-65-4 .cache/par.sh $1 $2 $3 "$S"
date
