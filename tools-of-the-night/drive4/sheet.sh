#!/bin/bash
# sheet.sh <rec-name> <out-name> [fps=15] [cols=5] [width=400] [from=0] [to=9999] [crop WxH+X+Y]
# pictures of a recording, one after the other, with the second on each
D=/private/tmp/claude-501/s/257038339302/scratchpad/drive4
O=/Users/yaseenmo/Developer/unlit-try/shots/fresh-alone
python3 -I - "$D/rec/$1" "$O/$2.jpg" "${3:-15}" "${4:-5}" "${5:-400}" "${6:-0}" "${7:-9999}" "${8:-}" <<'PY'
import sys, os, subprocess
d,out,fps,cols,w,a,b,crop=sys.argv[1:9]
fps=float(fps);a=float(a);b=float(b)
fs=sorted(os.listdir(d)); pick=[]; nxt=a
for f in fs:
    t=float(f[:-4].split('_')[1])
    if t<a or t>b: continue
    if t+1e-6>=nxt:
        pick.append((t,f)); nxt=max(nxt+1/fps,t+0.5/fps)
args=['magick','montage','-background','#222','-fill','white','-font','/System/Library/Fonts/Supplemental/Arial.ttf','-pointsize','14']
for t,f in pick:
    args+=['-label','%.2f'%t]
    if crop: args+=['(',os.path.join(d,f),'-crop',crop,'+repage',')']
    else: args+=[os.path.join(d,f)]
args+=['-tile',cols+'x','-geometry',w+'x+4+4','-quality','85',out]
subprocess.run(args,check=True)
print(len(pick),'pictures ->',out)
PY
