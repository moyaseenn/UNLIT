import re,json
p='/Users/yaseenmo/Developer/unlit/src/content/town/places/66-dfs.ts'
s=open(p).read()
def q(c): 
    c=c.strip('\n')
    return "'"+c.replace('\\','\\\\').replace("'","\\'").replace('\n','\\n')+"'"
def js(v): return json.dumps(v)
def job(starter,checks,answers,wrong,ind,lst=False):
    o=["{","  mode: 'function',"]
    if lst:o.append("  list: true,")
    if starter:o.append("  starter: "+q(starter)+",")
    o.append("  checks: [")
    for c in checks:
        if len(c)==3:o.append(f"    {{ setup: {q(c[0])}, call: {q(c[1])}, want: {js(c[2])} }},")
        else:o.append(f"    {{ call: {q(c[0])}, want: {js(c[1])} }},")
    o.append("  ],");o.append("  answers: [")
    for a in answers:o.append("    "+q(a)+",")
    o.append("  ],");o.append("  wrong: [")
    for c,sl in wrong:o.append(f"    {{ code: {q(c)}, slip: {q(sl)} }},")
    o.append("  ],");o.append("}")
    return ("\n"+ind).join(o)
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a)
    s=s.replace(a,b)
