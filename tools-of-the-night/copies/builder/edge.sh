#!/bin/zsh
# what goes wrong: a typo, an endless loop, the ladder of help, turning numbers, stepping, leaving and coming back: .cache/edge.sh <out> <w> <h>
cd ~/Developer/unlit-try/live/builder
K='document.querySelector(".keys").textContent.includes'
GO="until $K(\"Go on\")"; RUN="until $K(\"Run it\"); wait 700"; ASK='until document.querySelector(".answer textarea")'
CLICK() { echo "eval [...document.querySelectorAll('.keys button')].find(b=>b.textContent.includes('$1')).dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))" }
S="key Enter; $GO; wait 300; key Enter; wait 300; $GO; wait 400; key Enter; $ASK; wait 200; type 7; key Enter; $GO; wait 300; key Enter; $RUN"
S="$S; type print(\"SQUAWK!); wait 300; key Meta+Enter; $GO; wait 700; shot typo; key Enter; wait 700; shot typo2; $RUN; shot typo3"
S="$S; key Meta+a; key Backspace; type while True:; key Enter; type print(biscuits); wait 200; key Meta+Enter; wait 6000; shot loop1; until $K(\"Go on\") || $K(\"Run it\"); wait 700; shot loop2; key Enter; wait 900; shot loop3; $RUN"
S="$S; key Meta+a; key Backspace; wait 200; key Meta+Enter; wait 1200; shot empty; $RUN; $(CLICK 'Stuck?'); wait 700; shot help1; $(CLICK 'Stuck?'); wait 700; shot help2; $(CLICK 'Stuck?'); wait 700; shot help3; $(CLICK 'Stuck?'); wait 700; shot help4; $(CLICK 'Stuck?'); wait 700; shot help5"
S="$S; type print(\"Ahoy!\"); key Enter; type print(biscuits); key Escape; wait 700; shot let1; key ArrowUp; key ArrowUp; wait 1800; shot let2; key Tab; key ArrowDown; key ArrowDown; wait 1500; shot let3; key Meta+Enter; wait 500; key Space; $GO; wait 600; shot after; key Enter; wait 500; $GO; wait 400; shot raised"
S="$S; key Escape; wait 1500; shot out1; wait 1500; shot out2; eval game.book.level('build-65-1'); eval game.book.draft('build-65-1'); wait 500; key Enter; wait 4000; shot back1; wait 2500; shot back2"
.cache/par.sh $1 $2 $3 "$S"
date
