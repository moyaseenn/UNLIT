cd ~/Developer/unlit-try/live/flame
rm -f .cache/s/look1/*
bash .cache/still.sh look1 65-strings 0 'wait 900; shot 0; key Enter; until window.game.stage.flame.shown; wait 1200; key Enter; wait 700; type HELLO; wait 500; shot a; eval (window.f = window.game.stage.flame, window.e = window.game.stage.editor, window.b = window.e.box(1, 7, 12), window.f.small = true, void window.f.go((window.b.x0 + window.b.x1) / 2, window.b.y0 + (window.b.y1 - window.b.y0) * 0.14, 300, 0.68)); wait 900; shot b; eval (window.f.mood = "wrong", 1); wait 900; shot c; eval (window.f.mood = "proud", 1); wait 700; shot d'
python3 - <<'P'
from PIL import Image
d='/Users/yaseenmo/Developer/unlit-try/live/flame/.cache/s/look1/'
def crop(n,box): return Image.open(d+n+'.png').convert('RGB').crop(box)
z=crop('0',(200,300,1400,1200)).resize((800,600)); a=crop('a',(1200,440,2100,840)); b=crop('b',(1500,340,2400,740)); c=crop('c',(1500,340,2400,740)); e=crop('d',(1500,340,2400,740))
s=Image.new('RGB',(1808,1420)); s.paste(z,(0,0)); s.paste(a,(908,0)); s.paste(b,(0,610)); s.paste(c,(908,610)); s.paste(e,(0,1018)); s.save(d+'all.png'); print(s.size)
P
