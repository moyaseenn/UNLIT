#!/bin/bash
# swatches.sh <name of photo pair without -paint/-lit> then lines "label x0 y0 x1 y1"
D=/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-live/srgb
while read -r label a b c d n; do [ -z "$label" ] && continue
  echo "$label paint $(python3 swatch.py $D/$1-paint.png $a $b $c $d ${n:-7})"; [ -f $D/$1-lit.png ] && echo "$label lit   $(python3 swatch.py $D/$1-lit.png $a $b $c $d ${n:-7})"; done
