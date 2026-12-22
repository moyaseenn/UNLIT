# my copy first: does any lantern still cover a face or a letter? Then the wide check on the real game
L=/private/tmp/claude-501/s/257038339302/scratchpad; S=/Users/yaseenmo/Developer/unlit-try/shots/people-a; R=http://127.0.0.1:4176; C=http://127.0.0.1:4174
cd ~/Developer/unlit-try/live/people-a
while kill -0 $1 2> /dev/null; do sleep 3; done
rm -rf $S/near/lan1; node tools/watch/houses.mjs $S/near/lan1 --at 65-names --url $C --every --pages 1 --limit 900 --with tools/watch/lantern.js > $L/lan1.log 2>&1
rm -rf $S/near/lan2; node tools/watch/houses.mjs $S/near/lan2 --at 65-strings,65-variables,65-first,65-booleans,65-conditions,65-sequences,65-loops,65-functions,65-types --url $C --pages 2 --limit 900 --with tools/watch/lantern.js > $L/lan2.log 2>&1
