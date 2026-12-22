#!/bin/bash
# strip.sh id-step tag first count step cols [w h] -> .cache/shots/street/strip-<id-step>.jpg : only the picture's corner of many frames, one after the other
cd /Users/yaseenmo/Developer/unlit-try/live/java-two/.cache/shots/street
W=${7:-425}; H=${8:-265}; n=0; in=(); f=""; lay=""
for ((k=$3; n<$4; k+=$5)); do p=$(printf "%s%s-%03d.jpg" "$1" "$2" $k); [ -f "$p" ] || break; in+=(-i "$p"); f+="[$n:v]crop=$W:$H:0:0,scale=${SC:-300}:-2,drawbox=0:0:iw:ih:white:1[a$n];"; lay+="$(( (n % $6) * ${SC:-300} ))_$(( (n / $6) * (${SC:-300} * H / W + 1) ))|"; n=$((n+1)); done
for ((i=0;i<n;i++)); do f+="[a$i]"; done
ffmpeg -loglevel error -y "${in[@]}" -filter_complex "${f}xstack=inputs=$n:layout=${lay%|}:fill=black[o]" -map "[o]" -q:v 4 "strip-$1$2.jpg" && ls -la "strip-$1$2.jpg" | awk '{print $5}'
