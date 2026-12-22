#!/bin/zsh
# All pictures of the bare shape for the lead, in ~/Developer/unlit-try/shots/tower. Usage: set.sh [name of the round, default "gray"]
N=${1:-gray}; O=/Users/yaseenmo/Developer/unlit-try/shots/tower; T=/private/tmp/claude-501/s/257038339302/scratchpad/tower/look; J="node /Users/yaseenmo/Developer/unlit-try/tower/tower/shot.mjs"; mkdir -p $O
eval $J $O/$N-1-front.png cols=1 label=no front:gray:190,0,772,937,1.4
eval $J $O/$N-2-left-right.png cols=2 label=no left:gray:200,0,772,937 right:gray:200,0,772,937 | tail -1
eval $J $O/$N-3-street.png cols=3 label=no street-left:gray:560,0,800,810,.75 street:gray:320,0,800,810,.75 street-right:gray:80,0,800,810,.75 | tail -1
eval $J $O/$N-4-writing.png cols=2 label=no write0:gray:0,0,1440,810,.55 write1:gray:0,0,1440,810,.55 write2:gray:0,0,1440,810,.55 write3:gray:0,0,1440,810,.55 | tail -1
eval $J $T/bl.png cols=1 label=no not=quay flat:black:190,0,812,937 | tail -1
ffmpeg -v error -y -i $T/bl.png -vf "scale=-1:178:flags=area" $T/bl-s.png; ffmpeg -v error -y -i $T/bl-s.png -vf "scale=iw*4:ih*4:flags=neighbor" $T/bl-b.png
ffmpeg -v error -y -i $T/bl-s.png -i $T/bl-b.png -filter_complex "[0]pad=iw+40:712:20:(oh-ih)/2:color=0xf0ebde[a];[a][1]hstack=2" $O/$N-5-black-160.png
eval $J $O/$N-6-next-to-hers.png cols=3 label=no hers=front-shape:60,90,968,720,1 front:wire:250,0,680,937,.768 right:wire:250,0,680,937,.768 | tail -1
ls -la $O/$N-*.png | awk '{print $5, $9}'
