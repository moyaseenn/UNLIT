# try.sh "<old>" "<new>" : swap a piece of the shader for one picture, then put everything back
cd /Users/yaseenmo/Developer/unlit-try/engine && cp src/render/paint/shaders.ts .cache/e/sh-bak.ts && python3 - "$1" "$2" <<'P'
import sys
p='src/render/paint/shaders.ts'; s=open(p).read()
s=s.replace("vec2 gSlope = vec2(0.); float gCut = 0.;","vec2 gSlope = vec2(0.); float gCut = 0.; vec3 DBG = vec3(0.);",1)
a="      p.r = sat(p.r + (e.r - .5) * 1.1); p.g = max(p.g, e.g); p.b = max(p.b, e.b); p.a = max(p.a * (1. - e.g), e.a);\n    }\n"
s=s.replace(a,a.replace("    }\n","      DBG = vec3(e.r);\n    }\n"),1)
s=s.replace("  if (uShow == 1) c = a;","  if (uShow == 1) c = DBG;",1)
assert sys.argv[1] in s, 'not found'
s=s.replace(sys.argv[1],sys.argv[2],1); open(p,'w').write(s)
P
node .cache/e/shot.mjs .cache/e/n5.png "what=plank&cam=close&dist=1.9&up=1.0&aim=0.75&at=-0.5&light=lit&show=paint" 1440 810 1; python3 -c "
from PIL import Image
im=Image.open('/Users/yaseenmo/Developer/unlit-try/engine/.cache/e/n5.png').convert('RGB').crop((60,410,1100,640)); im.save('/Users/yaseenmo/Developer/unlit-try/engine/.cache/e/n5c.png')"; cp .cache/e/sh-bak.ts src/render/paint/shaders.ts
