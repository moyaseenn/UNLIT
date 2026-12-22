G=/private/tmp/claude-501/s/257038339302/scratchpad/drive/g
g() { printf "$1\n" | $G }
px() { printf 'eval +game.world.body.x.toFixed(2)\n' | $G | head -1 }
pos() { printf 'eval game.world.body.x.toFixed(2)+" / "+game.world.body.y.toFixed(2)\n' | $G }
# walk to a spot I can see, with real key presses, letting go when she's there
wk() { local x=$(px); local t=$1; if (( x < t )); then printf "down ArrowRight\nuntil game.world.body.x >= $t - 0.35\nup ArrowRight\nwait 350\n" | $G; else printf "down ArrowLeft\nuntil game.world.body.x <= $t + 0.35\nup ArrowLeft\nwait 350\n" | $G; fi; pos }
# jump: jp <right|left|none> <stop walking at x> ; holds space the whole way
jp() { local k=$1 t=$2; if [[ $k == right ]]; then printf "down Space\ndown ArrowRight\nuntil game.world.body.x >= $t || (window.__j=(window.__j||0)+1)>150\nup ArrowRight\nup Space\nwait 900\neval window.__j=0\n" | $G; elif [[ $k == left ]]; then printf "down Space\ndown ArrowLeft\nuntil game.world.body.x <= $t || (window.__j=(window.__j||0)+1)>150\nup ArrowLeft\nup Space\nwait 900\neval window.__j=0\n" | $G; else printf "down Space\nwait 450\nup Space\nwait 900\n" | $G; fi; pos }
