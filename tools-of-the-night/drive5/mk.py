import sys
D='/private/tmp/claude-501/s/257038339302/scratchpad/drive5'
W=open(D+'/words.js',encoding='utf-8').read().strip()
s=sys.stdin.read().replace('@WORDS',W)
open(D+'/cmd.txt','w',encoding='utf-8').write(s)
