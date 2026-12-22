#!/bin/zsh
# All pictures of the tower as the game's own renderer paints it, for the lead, in ~/Developer/unlit-try/shots/tower. Usage: painted.sh [name of the round, default "paint"]
# LINE is the renderer's base width for the black line: .045 gives 5 to 6 dots round the house at 1600 wide, as on her official pictures. The renderer itself still says .036.
N=${1:-paint}; LINE=${LINE:-.045}; O=/Users/yaseenmo/Developer/unlit-try/shots/tower; T=/private/tmp/claude-501/s/257038339302/scratchpad/tower/look; P=/Users/yaseenmo/Developer/unlit/docs/pictures; H=/Users/yaseenmo/Developer/unlit-try/tower/tower; mkdir -p $O $T; p() { node $H/painted.mjs $1 "$2&w=$LINE" ${@:3}; }; ALL="eye=0,8.6,34.6&look=0,8.6,0&fov=32"
# 6 and 8, the film of the tower waking up, and eight pictures out of it. 1 is the moment when all of it is awake, in a dark street
LINE=$LINE node $H/clip.mjs $O/$N-6-waking-up.mp4 1080 30 > /dev/null; LINE=$LINE node $H/clip.mjs $T/end.mp4 1280 30 0.5,1.3,2.7,3.05,3.75,4.6,7.45,11.62 > /dev/null; cp $T/end-7.45.png $O/$N-1-lit.png
ffmpeg -v error -y -i $T/end-0.5.png -i $T/end-1.3.png -i $T/end-2.7.png -i $T/end-3.05.png -i $T/end-3.75.png -i $T/end-4.6.png -i $T/end-7.45.png -i $T/end-11.62.png -filter_complex "[0][1][2][3]hstack=4[a];[4][5][6][7]hstack=4[b];[a][b]vstack,scale=2400:-1" $O/$N-8-film-in-eight-pictures.png
for l in lit half dark day; do p $T/pl-$l.png "light=$l&$ALL" 1600 900 330,0,940,900; done; ffmpeg -v error -y -i $T/pl-lit.png -i $T/pl-half.png -i $T/pl-dark.png -i $T/pl-day.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack" $O/$N-2-lit-half-dark-day.png
p $O/$N-3-street.png "light=lit&cam=game&at=0" 1440 810
for f in 0 1 2 3; do p $T/pf$f.png "light=lit&cam=write&floor=$f" 1440 810; done; ffmpeg -v error -y -i $T/pf0.png -i $T/pf1.png -i $T/pf2.png -i $T/pf3.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack,scale=1920:-1" $O/$N-4-writing.png
p $T/pc1.png "light=lit&eye=2.7,2.9,8.6&look=2.7,2.7,0&fov=34" 900 700; p $T/pc2.png "light=lit&eye=-1.1,3.9,8.6&look=-1.1,3.7,0&fov=34" 900 700; p $T/pc3.png "light=lit&eye=.2,8.6,7.6&look=.2,8.5,0&fov=34" 900 700; p $T/pc4.png "light=lit&eye=-.4,14.4,10&look=-.4,13.9,0&fov=34" 900 700
ffmpeg -v error -y -i $T/pc1.png -i $T/pc2.png -i $T/pc3.png -i $T/pc4.png -filter_complex "[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack" $O/$N-5-close.png
# 7, next to her two official close-ups, all at the same size
p $T/k1.png "light=lit&eye=2.6,3.4,9.5&look=1.6,3.5,0&fov=40" 1600 1280; ffmpeg -v error -y -i $T/k1.png -i $P/teapot-9-close-up-door-and-fence.webp -i $T/end-7.45.png -i $P/teapot-10-close-up-door-and-spout.webp -filter_complex "[0]scale=1200:960[a];[1]scale=1200:960[b];[2]pad=1600:1280:160:0:color=0x3a3a82,scale=1200:960[c];[3]scale=1200:960[d];[a][b]hstack[x];[c][d]hstack[y];[x][y]vstack" $O/$N-7-next-to-hers.png
ls -la $O/$N-* | awk '{print $5, $9}'
