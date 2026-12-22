#!/bin/zsh
# the Jukebox in its poses, without a program: .cache/juke-look.sh <out> <w> <h> [more]   more: then the Parrot's and the organ's part of third.sh
cd ~/Developer/unlit-try/live/builder
KEYS='document.querySelector(".keys").textContent'
GO="until $KEYS.includes('Go on')"
I="game.world.island.lots.findIndex(l=>l.id==='build-65-4')"; T="game.world.places[$I].thing"; L="game.world.lot($I)"
O="{rest:s=>new Promise(r=>setTimeout(r,s*1000)),say(){}}"
say(){ local s="$T.begin($O)"; for x in "$@"; do case $x in '>'*) s="$s.then(()=>$T.asked('${x#>}',$O))" ;; *) s="$s.then(()=>$T.line('$x',0,$O))" ;; esac; done; echo "$s"; }
FOUR=(' 1  3:20  Wet Shoes' ' 2  1:12  Soup' ' 3  2:20  Last Tram' ' 4  3:05  Blue Door' 'All of it: 9:57')
S="until $T; wait 1500; shot v0; eval game.world.light($I,5)&&0; pass 2500; shot v1; eval game.world.put($L.s-7)&&0; pass 2000; shot v2; eval game.world.put($L.s-0.6)&&0; until [...game.spots.values()].some(s=>s.id==='build-65-4'&&s.near()); pass 600; key Enter; $GO; wait 700; shot f0"
S="$S; eval ($(say '>show' $FOUR).then(()=>0),0); film a,16,260; pass 700; shot f1; size 1093,520; wait 1500; shot f1s; size 1920,1080; wait 2200; shot f1b; size $2,$3; wait 1200"
S="$S; eval ($T.asked('first',$O).then(()=>$T.asked('blue door',$O)).then(()=>$T.asked('show',$O)).then(()=>$T.line(' 1  3:05  Blue Door',0,$O)).then(()=>$T.line(' 2  3:20  Wet Shoes',0,$O)).then(()=>$T.line(' 3  1:12  Soup',0,$O)).then(()=>$T.line('All of it: 6:37',0,$O)),0); film b,18,280; pass 900; shot f2"
S="$S; eval ($T.asked('drop',$O).then(()=>$T.asked('gull',$O)).then(()=>$T.line('NOT HERE',0,$O)).then(()=>$T.asked('dance',$O)).then(()=>$T.line('I do not know that word.',0,$O)),0); film c,12,280; eval ($T.asked('undo',$O),0); film u,5,280"
S="$S; eval ($T.end($O),0); film d,34,330; shot f3"
S="$S; eval ($(say '>show' ' 1  1:00  Rain' ' 2  1:05  Salt' ' 3  1:59  Gull' ' 4  1:12  Soup' ' 5  3:05  Blue Door' ' 6  3:24  Stairs' ' 7  3:20  Wet Shoes' ' 8  0:47  Moth' ' 9  2:20  Last Tram' '10  4:01  Harbour' '11  0:09  Umbrella' 'All of it: 22:22'),0); pass 6500; shot f4"
SITE=build-65-4 .cache/par.sh $1 $2 $3 "$S"
[ -n "$4" ] && .cache/third.sh ${1}x b
date
