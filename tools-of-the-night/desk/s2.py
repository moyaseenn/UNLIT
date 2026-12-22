from lib import F
f=F('66-stacks')
f.r("Go back through `rooms`, the newest first. Return the rooms on the way, and stop once `place` is on the list. If `place` never comes, return all of them.","Go back through `rooms`, newest first, as far as `place`. Return the rooms on the way, `place` too. If Tam was never there, return them all.")
f.r("A step lays a piece of rope. If it is the opposite of the newest piece lying there, that piece is picked up instead. Opposites: `N` and `S`, `E` and `W`. Return what is left, oldest first.","A step lays one piece of rope. A step opposite to the newest piece still there picks that piece up instead. `N` is opposite `S`, `E` is opposite `W`. Return what is left, oldest first.")
f.r("Each pair in `moves` takes the top ring of one peg to another. Skip it when the first peg is empty, or when a smaller ring is on top of the second. Return `pegs`.","Each pair in `moves` takes the top ring from one peg to another. Skip it if the first peg is empty, or the second has a smaller ring on top. Return `pegs`.")
f.r("'rings on pegs 0 to 2, bottom first'","'ring sizes on each peg, bottom first'")
f.r("'pairs, from peg, to peg'","'pairs, from which peg to which'")
f.r("A number goes on the pile. `\"+\"` takes the top two off and puts back their sum. `\"-\"` takes them off and puts back the lower minus the top. Return the top number at the end.","Numbers go on a pile. `\"+\"` takes the top two off and puts back their sum. `\"-\"` puts back the lower one minus the top one. At the end, return the top number.")
f.w()
