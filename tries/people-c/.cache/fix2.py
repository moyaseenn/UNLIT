import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        if a not in s: print('MISSING in',f,':',a[:110]); continue
        s=s.replace(a,b,1)
    open(f,'w').write(s)
S='src/world/folk/stars/'
sub(S+'dov.ts',[("[0.78, 0.72, 0.8, -1]","[0.78, 0.72, 0.8, -1, 0.20, 0.08]")])
sub(S+'marisol.ts',[("[0.80, 0.78, 0.85, 1]","[0.80, 0.78, 0.85, 1, 0.46, 0.10]"),("boot = m.ink('redDark')","boot = m.ink('wood')")])
sub(S+'tomasz.ts',[("[0.85, 0.8, 0.85, -1]","[0.85, 0.8, 0.85, -1, 0.34, 0.11]")])
sub(S+'wen.ts',[("[0.82, 0.76, 0.8, 1]","[0.82, 0.76, 0.8, 1, 0.37, 0.14]"),("boot = m.ink('redDark')","boot = m.ink('jade')")])
sub('src/world/folk/props.ts',[("stop = m.thing('red')","stop = m.thing('coral')")])
