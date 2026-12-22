# the ledges I could stand on around me: led.sh A x0 x1
print -r -- "$1 eval game.world.ledgeSets.flat().filter(l=>l.x1>$2&&l.x0<$3).map(l=>[l.id,l.x0.toFixed(1)+'..'+l.x1.toFixed(1),'y '+l.y.toFixed(2),l.stone?'street':'',l.lit?'':'dark'].join(' ')).join('; ')" | /private/tmp/claude-501/s/257038339302/scratchpad/drive5/g
