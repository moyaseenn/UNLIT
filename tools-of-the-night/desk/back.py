import json,sys
P='/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/agent-a4b7bd02158d04e5e.jsonl'
out='/private/tmp/claude-501/s/257038339302/scratchpad/back/'
import os; os.makedirs(out,exist_ok=True); n=0
for l in open(P):
    try: j=json.loads(l)
    except: continue
    m=j.get('message') or {}
    c=m.get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')=='tool_use' and b.get('name')=='Bash':
            cmd=b['input'].get('command','')
            if 'things.ts' in cmd and "python3 - <<'EOF'" in cmd and ('export function scales' in cmd or 'the block a big bell hangs from' in cmd or "const X = -2.4, w = 0.62; put(" in cmd):
                n+=1; open(out+f'{n}.txt','w').write(cmd); print(n, j.get('timestamp'), len(cmd), cmd[:80].replace('\n',' '))
