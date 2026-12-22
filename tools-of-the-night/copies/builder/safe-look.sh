#!/bin/zsh
# the Safe's stage in its poses, without a program: .cache/safe-look.sh <out> <w> <h> [street|face|open]
cd ~/Developer/unlit-try/live/builder
GO='until document.querySelector(".keys").textContent.includes("Go on")'
RUN='until document.querySelector(".keys").textContent.includes("Run it"); wait 700'
ASK='until document.querySelector(".answer textarea")'
I="game.world.island.lots.findIndex(l=>l.id==='build-65-3')"
T="game.world.places[$I].thing"
O="{rest:s=>new Promise(r=>setTimeout(r,s*1000)),say(){}}"
case $4 in
street) S="until $T; wait 1500; shot v0; eval game.world.light($I,5)&&0; wait 2500; shot v1; eval game.world.put(game.world.lot($I).s-7)&&0; wait 2500; shot v2" ;;
face) S="until $T; eval game.world.light($I,5)&&0; wait 800; key Enter; $GO; wait 600; shot f0; eval $T.asked('50',$O).then(()=>$T.line('LOWER *********',0,$O)).then(()=>0); wait 500; shot f1; eval $T.asked('5',$O).then(()=>$T.line('HIGHER *****',0,$O)).then(()=>0); wait 400; shot f2; eval $T.asked('5',$O).then(()=>$T.line('SULK',0,$O)).then(()=>0); wait 200; shot f3; eval $T.asked('25',$O).then(()=>$T.line('LOWER *******',0,$O)).then(()=>0); wait 200; shot f4; eval $T.line('SHUT',0,$O).then(()=>0); wait 300; shot f5" ;;
open) S="until $T; eval game.world.light($I,5)&&0; wait 800; key Enter; $GO; wait 600; eval $T.asked('47',$O).then(()=>($T.line('OPEN 4',0,$O),0)); film g,14,300; wait 1500; shot g1; eval $T.line('L E M O N',0,$O).then(()=>0); wait 1200; shot g2; eval $T.begin($O).then(()=>0); wait 600; shot g3" ;;
esac
SITE=build-65-3 .cache/par.sh $1 $2 $3 "$S"
date
