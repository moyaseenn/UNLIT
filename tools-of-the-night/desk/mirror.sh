#!/bin/zsh
# a still copy of the game to look at while others are in the middle of their files
S=/private/tmp/claude-501/s/257038339302/scratchpad; M=$S/mine; R=/Users/yaseenmo/Developer/unlit
rsync -a --delete --exclude node_modules --exclude .git --exclude docs --exclude dist --exclude proof --exclude '*-frames' $R/ $M/
[ -e $M/node_modules ] || ln -s $R/node_modules $M/node_modules
for f in "$@"; do git -C $R show HEAD:$f > $M/$f; done
