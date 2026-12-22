# sheet out in1 in2 [in3 in4]: two or four pictures on one page, to look at them together
B=~/Developer/unlit-try/shots/beginner66
sheet() { local out=$1; shift; local f=(); for x in $@; do f+=("$B/$x.jpg"); done; magick montage $f -tile 2x -geometry 760x427+4+4 -background '#222' $B/$out.jpg; echo $B/$out.jpg }
