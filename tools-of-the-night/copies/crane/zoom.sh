#!/bin/bash
# zoom.sh in out x y w h scale : crops and enlarges with the Mac's own tool (magick takes minutes when the Mac is busy)
sips -s format png --cropToHeightWidth $6 $5 --cropOffset $4 $3 "$1" --out "$2" >/dev/null 2>&1 && sips --resampleHeightWidth $(($6*$7)) $(($5*$7)) "$2" --out "$2" >/dev/null 2>&1; ls -la "$2" | cut -c30-140
