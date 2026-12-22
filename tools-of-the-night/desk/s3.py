from lib import F
f=F('66-stacks')
f.r("A step lays one piece of rope. A step opposite to the newest piece still there picks that piece up instead. `N` is opposite `S`, `E` is opposite `W`. Return what is left, oldest first.","Each step lays rope. When it is opposite to the newest piece still there, it picks that up instead. `N` and `S` are opposites, `E` and `W` too. Return the rope, oldest first.")
f.r("Numbers go on a pile. `\"+\"` takes the top two off and puts back their sum. `\"-\"` puts back the lower one minus the top one. At the end, return the top number.","Numbers go on a pile. `\"+\"` takes the top two off and puts their sum back. `\"-\"` does the same, with the lower one minus the top one. Return the number left on top.")
f.w()
