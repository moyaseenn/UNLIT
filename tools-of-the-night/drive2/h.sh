D=/private/tmp/claude-501/s/257038339302/scratchpad/drive2
G=$D/g
g() { printf "$1\n" | $G }
raw() { cat | $G }
. $D/sheet.sh
sh_() { local out=$1; shift; sheet $out "$@" 2>/dev/null >/dev/null; echo "~/Developer/unlit-try/shots/beginner/$out.jpg" }
# one step: press a key, let the game go on until nothing new can be read, then the text and one picture
en() { printf "key $1\nsettle ${3:-14}\nshot $2\ntext\n" | $G }
# say an answer: type it, Enter
say() { print -r -- "type $1
key Enter
settle ${3:-14}
shot $2
text" | $G }
look() { printf "settle ${2:-6}\nshot $1\ntext\n" | $G }
# write a program the way a person does: clear, then line by line; the editor pushes in by itself after a ":"
_prog() { python3 - "$@" <<'PY'
import sys
mode=sys.argv[1]; ind=int(sys.argv[2]); lines=sys.argv[3:]
out=['key Meta+a','key Backspace'] if mode=='new' else ['key Backspace']*4 if mode=='pass' else []
for i,l in enumerate(lines):
    n=(len(l)-len(l.lstrip(' ')))//4
    if i:
        out.append('key Enter')
        for _ in range(max(0,ind-n)): out.append('key Backspace')
        if n>ind: out.append('type '+'    '*(n-ind))
    s=l.strip()
    if s: out.append('type '+s)
    ind=n+(1 if s.endswith(':') else 0)
print('\n'.join(out))
PY
}
wp() { _prog new 0 "$@" | $G }
ap() { _prog pass "$@" | $G }
# light it: many lines (⌘ Enter) or one line (Enter), then what the screen says and a picture
li() { printf "key Meta+Enter\nsettle ${2:-40}\nshot $1\ntext\n" | $G }
l1() { printf "key Enter\nsettle ${2:-40}\nshot $1\ntext\n" | $G }
why() { printf "press1 Why?|What helps?|Say it again\nsettle 6\nshot $1\ntext\n" | $G | tail -${2:-7} }
scrap() { printf "press N.'s scrap\nsettle 6\nshot $1\ntext\n" | $G | tail -${2:-7} }
# contact sheet, quick: sheet2 folder/out in1 in2 ...
sheet2() { local out=$1; shift; python3 - "$out" "$@" <<'PY'
import sys,subprocess,os
B=os.path.expanduser('~/Developer/unlit-try/shots/beginner/')
out,ins=sys.argv[1],[x for x in sys.argv[2:] if os.path.exists(B+x+'.jpg')]
a=[]
for x in ins: a+=['-i',B+x+'.jpg']
f=';'.join(f'[{i}:v]scale=760:-1[v{i}]' for i in range(len(ins)))
if len(ins)==1: f='[0:v]scale=760:-1[o]'
else: f+=';'+''.join(f'[v{i}]' for i in range(len(ins)))+f'xstack=inputs={len(ins)}:layout='+'|'.join(f'{(i%2)*764}_{(i//2)*432}' for i in range(len(ins)))+':fill=0x222222[o]'
subprocess.run(['ffmpeg','-loglevel','error','-y',*a,'-filter_complex',f,'-map','[o]','-frames:v','1',B+out+'.jpg'],check=True)
print(B+out+'.jpg')
PY
}
# the ledges I see around me (what I can stand on), from x to y
led() { print -r -- "eval game.world.ledgeSets.flat().filter(l=>l.x1>$1&&l.x0<$2).map(l=>[l.id,l.x0.toFixed(1)+'..'+l.x1.toFixed(1),'y '+l.y.toFixed(2),l.stone?'street':'',l.lit?'':'dark'].join(' ')).join('\n')" | $G | python3 -c "import sys,json;print(json.loads(sys.stdin.read().strip().split(chr(10))[0]))" }
# start my browser fresh with this address (only if none of mine is open)
start() { local u=$1; $G <<< 'quit' >/dev/null 2>&1; for i in $(seq 1 40); do [ -S $D/s.sock ] || break; pgrep -f "node drive.mjs .*#mine" >/dev/null || break; sleep 0.5; done; rm -f $D/s.sock $D/drive.log; (cd $D && nohup node drive.mjs "$u" '#mine' > drive.log 2>&1 &) ; for i in $(seq 1 150); do grep -q '^up' $D/drive.log 2>/dev/null && break; sleep 1; done; cat $D/drive.log }
quit_() { $G <<< 'quit'; }
# many movement steps in one call: mv 'walk 85' 'jump 83.6' ...
mv_() { local s=""; for x in "$@"; do s="$s$x\n"; done; printf "$s" | $G }
# back into my own game in the newest file (Play on the title), then the text
again() { printf "goto ?full&film\ntick 60\nkey Enter\ntick 200\npos\ntext\n" | $G; stat -f '%Sm' -t '%H:%M' ~/Developer/unlit/dist/UNLIT.html }
# real time: jump while an arrow is held; rj ArrowRight 350
rj() { printf "down $1\ndown Space\nwait $2\nup Space\nup $1\nwait 500\npos\n" | $G }
# floor 1 of the crane filled in and lit
crane1() { printf "click 1200 304\nkey End\nkeys Backspace 6\ntype * 2\nclick 1150 372\nkey End\nkeys Backspace 6\ntype - 3\ntick 10\ntext\n" | $G | grep -e 'pile =' -e 'hook ='; printf "key Enter\nsettle 40\nkey Enter\nsettle 7\npos\n" | $G | tail -1 }
# the hint button of the newest version (N.'s scrap)
hint() { printf "press Give me a hint\ntick 60\nsettle 10\nshot $1\ntext\n" | $G | tail -${2:-7} }
# light the whole program and look at the end: lit pic
lit() { printf "key Meta+Enter\ntick 60\nsettle 60\nshot $1\ntext\n" | $G }
