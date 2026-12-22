import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:110]); continue
        s=s.replace(a,b,1)
    open(f,'w').write(s)
sub('src/world/palette.ts',[
("  hair: { c: ['#060820'","""  skinFair: { c: ['#2d3377', '#5355a4', '#9a98d4', '#b8706a', '#f3b590', '#ffdcba'], cls: 1 },
  skinGold: { c: ['#272c6c', '#474a98', '#8684c4', '#94604c', '#d69a60', '#f5c68a'], cls: 1 },
  blushDeep: { c: ['#1c2258', '#2e3476', '#5a559c', '#6a2a38', '#a4463c', '#bf5a45'], cls: 3 },
  hair: { c: ['#060820'"""),
])
sub('src/render/face.ts',[("C.x < 3.5 ? vec3(.56, .11, .13) : vec3(.76, .43, .13);","C.x < 3.5 ? vec3(.56, .11, .13) : vec3(.545, .235, .115);")])
S='src/world/folk/stars/'
def feat(k, reps):
    p=S+k+'.ts'; t=open(p).read()
    for a,b in reps:
        if a not in t: print('MISSING',k,a[:80]); continue
        t=t.replace(a,b)
    open(p,'w').write(t)
feat('nura',[("shade: [0.80, 0.10, 0.92, 0.85]","shade: [0.70, 0.12, 0.90, 0.9]")])
feat('dov',[("shade: [0.62, 0.10, 0, 1]","shade: [0.36, 0.16, 0, 1]"),("m.ink('skin')","m.ink('skinFair')"),("m.ink('skin', PAT.face, 'blush'","m.ink('skinFair', PAT.face, 'blush'")])
feat('wen',[("shade: [0.76, 0.05, 0, 0.8]","shade: [0.58, 0.05, 0, 0.8]"),("brow: [0.385, 0.62, 0.125, 0.050, 0.05]","brow: [0.385, 0.50, 0.130, 0.046, 0.05]")])
feat('tomasz',[("eye: [0.275, 0.06, 0.096, 0.130]","eye: [0.345, 0.07, 0.100, 0.138]"),("brow: [0.330, 0.42, 0.270, 0.125, 0.085]","brow: [0.355, 0.43, 0.275, 0.120, 0.085]"),("shade: [0.70, 0.08, 0, 0.9]","shade: [0.56, 0.10, 0, 0.9]")])
feat('bo',[("mouth: [0, -0.60, 0.270]","mouth: [0, -0.56, 0.270]"),("'blush'","'blushDeep'")])
