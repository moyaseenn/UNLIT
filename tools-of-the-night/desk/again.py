import re
B='/private/tmp/claude-501/s/257038339302/scratchpad/back/'
def body(f):
    s=open(B+f).read(); i=s.index("python3 - <<'EOF'\n")+len("python3 - <<'EOF'\n"); return s[i:s.index("\nEOF\n",i)]
one=body('1.txt'); exec(one,{})
three=body('3.txt'); k=three.index("p='/Users/yaseenmo/Developer/unlit-try/live/houses/src/world/fronts/kit/things.ts'"); exec(three[k:],{})
four=body('4.txt'); exec(four,{})
p='/Users/yaseenmo/Developer/unlit-try/live/houses/src/world/fronts/kit/things.ts'; s=open(p).read()
assert s.count("mat2: 'sky'")==2; s=s.replace("mat2: 'sky'","mat2: '#3f5f92'")
assert s.count("wood: 'amber'")==1; s=s.replace("wood: 'amber'","wood: '#cb7a40'")
open(p,'w').write(s)
