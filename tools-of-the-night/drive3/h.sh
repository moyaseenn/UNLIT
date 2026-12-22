D=/private/tmp/claude-501/s/257038339302/scratchpad/drive3
G=$D/g
g() { printf "$1\n" | $G }
raw() { cat | $G }
. $D/sheet.sh
sh_() { local out=$1; shift; sheet $out "$@" 2>/dev/null >/dev/null; echo "~/Developer/unlit-try/shots/beginner66/$out.jpg" }
# one step: press a key, let the game go on until nothing new can be read, then the text and one picture
en() { printf "key $1\nsettle ${3:-14}\nshot $2\nnews\n" | $G }
# say an answer: type it, Enter
say() { print -r -- "type $1
key Enter
settle ${3:-14}
shot $2
news" | $G }
look() { printf "settle ${2:-6}\nshot $1\nnews\n" | $G }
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
li() { printf "key Meta+Enter\nsettle ${2:-40}\nshot $1\nnews\n" | $G }
l1() { printf "key Enter\nsettle ${2:-40}\nshot $1\nnews\n" | $G }
why() { printf "press Why?\nsettle 6\nshot $1\nnews\n" | $G | tail -${2:-14} }
scrap() { printf "press N.'s scrap\nsettle 6\nshot $1\nnews\n" | $G | tail -${2:-14} }
# contact sheet, quick: sheet2 folder/out in1 in2 ...
sheet2() { local out=$1; shift; python3 - "$out" "$@" <<'PY'
import sys,subprocess,os
B=os.path.expanduser('~/Developer/unlit-try/shots/beginner66/')
out,ins=sys.argv[1],sys.argv[2:]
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
start() { local u=$1; $G <<< 'quit' >/dev/null 2>&1; sleep 1.5; rm -f $D/s.sock; (cd $D && nohup node drive.mjs "$u" > drive.log 2>&1 &) ; for i in $(seq 1 90); do grep -q '^up' $D/drive.log 2>/dev/null && break; sleep 1; done; cat $D/drive.log }
quit_() { $G <<< 'quit'; }
# all ledges near me: x range, height over the street of this house
ledg() { local r=${1:-9}; print -r -- "eval (()=>{const w=game.world,b=w.body,all=[...w.ledgeSets.flat()];for(let i=0;i<w.island.lots.length;i++){if(Math.abs(w.lot(i).s-b.x)>30)continue;for(let n=0;n<4;n++){try{const a=w.answers.get(i)?.[n]??null; if(a&&a.ledges)all.push(...a.ledges)}catch(e){}}}return 'me '+b.x.toFixed(1)+' / '+b.y.toFixed(2)+' ;; '+[...new Set(all)].filter(l=>l.x1>b.x-$r&&l.x0<b.x+$r).sort((p,q)=>p.y-q.y).map(l=>(l.id??'?')+' '+l.x0.toFixed(1)+'..'+l.x1.toFixed(1)+' y'+(l.y-b.y).toFixed(2)+(l.stone?' street':'')+(l.lit===false?' DARK':'')).join(' ;; ')})()" | $G | python3 -c "import sys,json;print(json.loads(sys.stdin.read().strip().split(chr(10))[0]).replace(' ;; ','\n'))" }
# sheet of several pictures on one page, two in a row, 900 wide each: sh2 out a b c ...
sh2() { local out=$1; shift; python3 - "$out" "$@" <<'PY'
import sys,subprocess,os
B=os.path.expanduser('~/Developer/unlit-try/shots/beginner66/')
out,ins=sys.argv[1],[x for x in sys.argv[2:] if os.path.exists(B+x+'.jpg')]
W,H=900,506
a=[]
for x in ins: a+=['-i',B+x+'.jpg']
f=';'.join(f'[{i}:v]scale={W}:{H}[v{i}]' for i in range(len(ins)))
if len(ins)==1: f='[0:v]scale=1366:-1[o]'
else: f+=';'+''.join(f'[v{i}]' for i in range(len(ins)))+f'xstack=inputs={len(ins)}:layout='+'|'.join(f'{(i%2)*(W+4)}_{(i//2)*(H+4)}' for i in range(len(ins)))+':fill=0x222222[o]'
subprocess.run(['ffmpeg','-loglevel','error','-y',*a,'-filter_complex',f,'-map','[o]','-frames:v','1','-q:v','4',B+out+'.jpg'],check=True)
print(B+out+'.jpg')
PY
}
# after a wrong try: light it, then ask Why? and What helps? one after the other, a picture of each
wrong() { local n=$1; printf "key ${2:-Meta+Enter}\nsettle 50\nshot ${n}a\nnews\npress Why?\nsettle 5\nshot ${n}b\nnews\npress What helps?\nsettle 5\nshot ${n}c\nnews\n" | $G }
# after a wrong try: light it, then press whatever it offers (Why? / What helps?), a picture of each step that came
wrong() { local n=$1; printf "key ${2:-Meta+Enter}\nsettle 50\nshot ${n}a\nnews\n" | $G; local k=b; for w in 'Why?' 'What helps?'; do if printf 'text\n' | $G | grep -qF "$w"; then echo "=== $w"; printf "press $w\nsettle 5\nshot ${n}$k\nnews\n" | $G | grep -v '^settled'; k=$(echo $k | tr 'bc' 'cd'); fi; done }
# real clock: jump while walking. rj ArrowLeft 300
start() { local u=$1; $G <<< 'quit' >/dev/null 2>&1; sleep 2; rm -f $D/s.sock $D/drive.log; (cd $D && nohup node drive.mjs "$u" > drive.log 2>&1 &) ; for i in $(seq 1 90); do grep -q '^up' $D/drive.log 2>/dev/null && [ -S $D/s.sock ] && break; sleep 1; done; cat $D/drive.log }
