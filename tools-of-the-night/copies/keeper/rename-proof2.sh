#!/bin/sh
cd /Users/yaseenmo/Developer/unlit-try/live/keeper
sed -i '' "s/'strings names variables/'strings naming variables/" src/content/path.ts
sed -i '' "s/^export const HOUSES: Readonly<Record<string, string | null>> = {}/export const HOUSES: Readonly<Record<string, string | null>> = { '65-names': '65-naming' }/" src/play/moved.ts
echo "== 65-names is called 65-naming, with the line in moved.ts"
npx vitest run tests/play/old.test.ts 2>&1 | grep -E "isn't on the road|Tests |FAIL|Error" | sort | uniq -c | sort -rn | head -6
git checkout -q src/content/path.ts src/play/moved.ts
echo "== put back"; git status --short
