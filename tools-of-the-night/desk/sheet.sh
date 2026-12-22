#!/bin/zsh
# sheet.sh out.jpg cols width files...
out=$1; cols=$2; w=$3; shift 3
montage "$@" -tile ${cols}x -geometry ${w}x+6+6 -background '#222' -quality 86 $out
