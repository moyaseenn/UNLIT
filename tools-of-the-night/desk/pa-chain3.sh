# after Tomasz' house: the end of his last program picture by picture, then the other nine houses with the watcher
L=/private/tmp/claude-501/s/257038339302/scratchpad; S=/Users/yaseenmo/Developer/unlit-try/shots/people-a; C=http://127.0.0.1:4174
while kill -0 $1 2> /dev/null; do sleep 3; done
rm -rf $S/near/end1; FROM=call node $S/ends.mjs $S/near/end1 65-names:3 > $L/end1.log 2>&1
cd ~/Developer/unlit-try/live/people-a
rm -rf $S/near/lan2; node tools/watch/houses.mjs $S/near/lan2 --at 65-strings,65-variables,65-first,65-booleans,65-conditions,65-sequences,65-loops,65-functions,65-types --url $C --pages 2 --limit 900 --with tools/watch/lantern.js > $L/lan2.log 2>&1
