# dbg.sh "<glsl vec3>" "<query>" <out> : shows one inner number of the paint shader as a colour, then puts the file back
cd /Users/yaseenmo/Developer/unlit-try/engine && cp src/render/paint/shaders.ts .cache/e/sh-bak.ts && python3 - "$1" <<'P'
import sys
p='src/render/paint/shaders.ts'; s=open(p).read(); a="  if (uShow == 1) c = a;"; assert a in s
s=s.replace(a,a+"\n  c = "+sys.argv[1]+";",1); open(p,'w').write(s)
P
node .cache/e/shot.mjs "$3" "$2" 1440 810 1; cp .cache/e/sh-bak.ts src/render/paint/shaders.ts
