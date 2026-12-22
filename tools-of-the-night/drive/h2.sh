D=/private/tmp/claude-501/s/257038339302/scratchpad/drive
G=$D/g
g() { printf "$1\n" | $G }
raw() { cat | $G }
pos() { print -r -- 'eval game.world.body.x.toFixed(2)+" / "+game.world.body.y.toFixed(2)' | $G }
px() { print -r -- 'eval +game.world.body.x.toFixed(2)' | $G | head -1 }
# the page lets go of the key in the very frame she's there, because the Mac is so busy that my own "let go" comes late
REL='window.__rel=(k,c,ok)=>new Promise(r=>{const t0=performance.now();const f=()=>{if(ok()||performance.now()-t0>9000){for(const key of k)window.dispatchEvent(new KeyboardEvent("keyup",{key,code:key===" "?"Space":key,bubbles:true}));r(1)}else requestAnimationFrame(f)};f()})'
wk() { local t=$1 x=$(px); if (( x < t )); then print -r -- "eval $REL
eval (()=>{window.__p=__rel(['ArrowRight'],0,()=>game.world.body.x>=$t-0.25);return 1})()
down ArrowRight
eval window.__p
up ArrowRight
wait 300" | $G >/dev/null; else print -r -- "eval $REL
eval (()=>{window.__p=__rel(['ArrowLeft'],0,()=>game.world.body.x<=$t+0.25);return 1})()
down ArrowLeft
eval window.__p
up ArrowLeft
wait 300" | $G >/dev/null; fi; pos }
# jump towards x and stop walking there; space held the whole way
jp() { local k=$1 t=$2; if [[ $k == none ]]; then print -r -- 'down Space
wait 450
up Space
wait 900' | $G >/dev/null; else local K=ArrowRight C="game.world.body.x>=$t-0.25"; [[ $k == left ]] && { K=ArrowLeft; C="game.world.body.x<=$t+0.25"; }
print -r -- "eval $REL
eval (()=>{window.__p=__rel(['$K'],0,()=>$C);return 1})()
down Space
down $K
eval window.__p
up $K
up Space
wait 800" | $G >/dev/null; fi; pos }
# walk to each x until the Enter sign shows, tell me where
fe() { local x t; for x in "$@"; do wk $x >/dev/null; g 'wait 450' >/dev/null; t=$(print -r -- text | $G); if print -r -- "$t" | grep -q '  Enter'; then echo "Enter shows at $x"; pos; return 0; fi; done; echo "no Enter"; pos; return 1 }
# text on the screen, code lines only once
tx() { print -r -- text | $G | python3 -c "
import sys,re
for l in sys.stdin.read().split('\n'):
    m=re.match(r'(\S+)  (.*)',l)
    if not m: print(l); continue
    a,t=m.group(1),m.group(2)
    # the code is painted 3 or 4 times on top of itself
    for n in (4,3,2):
        k=len(t)
        w=t.split(' ')
        if len(w)%n==0 and len(w)>=n:
            s=len(w)//n
            p=[' '.join(w[i*s:(i+1)*s]) for i in range(n)]
            if len(set(p))==1: t=p[0]; break
    else:
        q=re.match(r'(.{4,}?) \1( \1)?( .*)?$',t)
        if q: t=q.group(1)
    if re.fullmatch(r'\d',t.strip()): continue
    print(a+'  '+t)
" }
# throw away what stands there and write anew (raw text, \n = new line)
w() { print -r -- "key Meta+a
key Backspace
type $1" | $G }
sh_() { local out=$1; shift; . $D/sheet.sh; sheet $out "$@" 2>/dev/null >/dev/null; echo "~/Developer/unlit-try/shots/beginner/$out.jpg" }
# write a program the way a person does: clears, then types line by line; the editor pushes in by itself after a ":",
# so I go back with Backspace when my line starts further left. Usage: wp 'line1' 'line2' ...
wp() { python3 - "$@" <<'PY' | $G
import sys
out=['key Meta+a','key Backspace']
ind=0
for i,l in enumerate(sys.argv[1:]):
    n=(len(l)-len(l.lstrip(' ')))//4
    if i: 
        out.append('key Enter'); out.append('wait 60')
        for _ in range(max(0,ind-n)): out.append('key Backspace')
        # further in than the editor put me
        if n>ind: out.append('type '+'    '*(n-ind))
    s=l.strip()
    if s: out.append('type '+s)
    ind=n+(1 if s.endswith(':') else 0)
print('\n'.join(out))
PY
}
# press one key like a person and look what the screen says then: en <key> <wait ms> <picture>
en() { g "hold $1 80\nwait $2\nshot $3" >/dev/null; tx }
# light it (many lines / one line)
li() { g "wait 300\nkey Meta+Enter\nwait $1\nshot $2" >/dev/null; tx }
l1() { g "wait 300\nkey Enter\nwait $1\nshot $2" >/dev/null; tx }
# keep what stands there but write over the word pass at the end: ap 'first line' '    second' (n = how far in the first line stands)
ap() { local in=$1; shift; python3 - $in "$@" <<'PY' | $G
import sys
ind=int(sys.argv[1]); out=['key Backspace']*4
for i,l in enumerate(sys.argv[2:]):
    n=(len(l)-len(l.lstrip(' ')))//4
    if i:
        out.append('key Enter'); out.append('wait 60')
        for _ in range(max(0,ind-n)): out.append('key Backspace')
        if n>ind: out.append('type '+'    '*(n-ind))
    s=l.strip()
    if s: out.append('type '+s)
    ind=n+(1 if s.endswith(':') else 0)
print('\n'.join(out))
PY
}
