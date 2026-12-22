import sys
src=open('/private/tmp/claude-501/s/257038339302/scratchpad/tx.py').read().rsplit('\nmain()',1)[0]
exec(src)
import re
for k in F:
    es=load(k)
    for i,e in enumerate(es):
        for kind,s in parts(e):
            if kind=='text:user' and (e.get('isCompactSummary') or re.search(r'(being continued from a previous|ran out of context|Primary Request|conversation (that )?(was|is) summarized below|<summary>)',s)):
                print(k,i,when(e),len(s),'compact' if e.get('isCompactSummary') else '', s[:100].replace('\n',' | '))
