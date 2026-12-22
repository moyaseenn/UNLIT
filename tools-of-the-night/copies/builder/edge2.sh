#!/bin/zsh
# a typo, the first two pieces, the notes, leaving in the middle, opening the game again: .cache/edge2.sh <out> <w> <h>
cd ~/Developer/unlit-try/live/builder
K='document.querySelector(".keys").textContent.includes'
GO="until $K(\"Go on\")"; RUN="until $K(\"Run it\"); wait 700"; ASK='until document.querySelector(".answer textarea")'
CLICK() { echo "eval [...document.querySelectorAll('.keys button')].find(b=>b.textContent.includes('$1')).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))" }
S="key Enter; $GO; wait 300; key Enter; wait 900; $GO; wait 400; key Enter; $ASK; wait 200; type 7; key Enter; wait 1500; $GO; wait 300; key Enter; wait 1200; $RUN"
S="$S; key Meta+Enter; wait 1200; shot blank; type print(; wait 500; shot typing; type \"SQUAWK!); wait 200; key Meta+Enter; wait 2500; shot typo; until $K(\"Go on\") || $K(\"Run it\"); wait 900; shot typo2; $(CLICK 'Why?'); wait 900; shot typo3"
S="$S; key Backspace; wait 200; type \"); key Enter; type print(biscuits); wait 300; shot fixed; key Meta+Enter; wait 1500; key Space; wait 1200; $GO; wait 600; shot after; key Enter; wait 1500; $GO; wait 400; shot raised; key Enter; wait 1500; $GO; wait 300; key Enter; $ASK; wait 200; type 13; key Enter; wait 1500; $GO; wait 300; key Enter; wait 1200; $RUN"
S="$S; key Meta+ArrowDown; key Enter; type mood = hours * 2 - biscuits; key Enter; type if mood >= 12:; key Enter; type print(\"You look rested.\"); wait 400; $(CLICK 'Stuck?'); wait 800; shot h1; $(CLICK 'Stuck?'); wait 800; shot h2; $(CLICK 'Stuck?'); wait 800; shot h3; $(CLICK 'Stuck?'); wait 800; shot h4; $(CLICK 'Stuck?'); wait 800; shot h5"
S="$S; key Escape; wait 700; key Escape; wait 1200; shot out1; wait 2600; shot out2; down ArrowRight; wait 900; up ArrowRight; wait 1500; shot away; eval game.book.level('build-65-1'); eval location.reload(); wait 4000; until window.ready && window.game && game.world && game.world.island && game.world.lot; wait 1500; eval game.world.put(game.world.lot(game.world.island.lots.findIndex(l=>l.id==='build-65-1')).s-0.6)&&0; wait 2500; shot again; key Enter; wait 5000; shot back1; wait 2500; shot back2; eval game.stage.editor.code"
Q='&save' .cache/par.sh $1 $2 $3 "$S"
date
