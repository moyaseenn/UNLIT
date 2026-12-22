# Lists the thinking blocks of one transcript: entry number, time, length. With a number, prints that one.
import json,sys
sys.argv.insert(1,'x') if False else None
exec(open('/private/tmp/claude-501/s/257038339302/scratchpad/tx.py').read().split("if __name__")[0]) if False else None
base='/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/'
keys={'java':'wf_f70eec20-c57/agent-a69ef0313a42916d6','sound':'wf_37d1e47a-112/agent-ab76bb5896bdd5e75','explain':'wf_37d1e47a-112/agent-a53494e3457da3a9b','puzzles':'wf_37d1e47a-112/agent-ae6002f2d3315e39f','comma':'wf_d781fbe3-36e/agent-a2c6a0a785b323ec1','memory':'wf_d781fbe3-36e/agent-a382f2d29211bd69f','tower':'wf_e0090968-34e/agent-a2875fe07cb9fe86f','ferry':'wf_e0090968-34e/agent-addf5575cd5ee8aaf','crane':'wf_e0090968-34e/agent-af6bd855f6c2c3978','kitchen':'wf_e0090968-34e/agent-ad11b39a914f767f5'}
k=sys.argv[1]; want=int(sys.argv[2]) if len(sys.argv)>2 else None
for i,l in enumerate(open(base+keys[k]+'.jsonl')):
    try: d=json.loads(l)
    except Exception: continue
    m=d.get('message') or {}
    c=m.get('content')
    if not isinstance(c,list): continue
    for b in c:
        if b.get('type')=='thinking':
            t=b.get('thinking') or ''
            if want is None:
                if t.strip(): print(i,(d.get('timestamp') or '')[11:19],len(t),t[:90].replace('\n',' '))
            elif want==i: print(t)
