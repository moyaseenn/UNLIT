R=/Users/yaseenmo/Developer/unlit; T=/private/tmp/claude-501/s/257038339302/scratchpad/ai-check
rm -f $T/src/content/skills/*; cp $R/tools/skills/check.mts $T/tools/skills/; echo '{"type":"module"}' > $T/package.json
for f in $R/src/content/skills/*.ts; do cp $f $T/src/content/skills/; (cd $T && node --check src/content/skills/$(basename $f) >/dev/null 2>&1 && node -e "import('$T/src/content/skills/$(basename $f)')" >/dev/null 2>&1) || { echo "left out, not readable yet: $(basename $f)"; rm $T/src/content/skills/$(basename $f); }; done
cd $T && node tools/skills/check.mts ai
