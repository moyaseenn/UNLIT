# make the page that shows my frozen copy of the tower: bash mine.sh m1, then ?what=tower&mine=m1 (a new name after every change, the server keeps the old one). &plan=<name> takes .cache/tower/src/<name>.ts for paint.ts
cd /Users/yaseenmo/Developer/unlit-try/engine
sed -e "s#from '\./#from '../../dev/#g" -e "s#from '\.\./src/#from '../../src/#g" -e "s#'\.\./\.\./tower/tower/src#'./src#g" -e "s#unlit-try/tower/tower/src/paint\.ts'#unlit-try/engine/.cache/tower/src/' + (q.get('plan') ?? 'paint') + '.ts'#g" dev/paint-tower.ts > .cache/tower/$1.ts
