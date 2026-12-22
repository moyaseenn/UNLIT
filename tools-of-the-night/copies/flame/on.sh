# on.sh <name>: stills of the first program: waiting left of the line, and over each word (the clock runs normally)
cd ~/Developer/unlit-try/live/flame
rm -f .cache/s/$1/*.png
bash .cache/still.sh $1 65-strings 0 'wait 900; key Enter; until window.game.stage.flame.shown; wait 1200; key Enter; wait 700; type HELLO; wait 500; shot a; eval (window.f = window.game.stage.flame, window.e = window.game.stage.editor, window.b = window.e.box(1, 7, 12), window.f.small = true, void window.f.go((window.b.x0 + window.b.x1) / 2, window.b.y0 + (window.b.y1 - window.b.y0) * 0.14, 300, 0.68)); wait 900; shot b'
python3 - $1 <<'P'
import sys
from PIL import Image
d='/Users/yaseenmo/Developer/unlit-try/live/flame/.cache/s/'+sys.argv[1]+'/'
box=(1100,280,2732,1000)
a=Image.open(d+'a.png').crop(box); b=Image.open(d+'b.png').crop(box)
s=Image.new('RGB',(box[2]-box[0],2*(box[3]-box[1])+8)); s.paste(a,(0,0)); s.paste(b,(0,box[3]-box[1]+8)); s.save(d+'ab.png'); print(s.size)
P
