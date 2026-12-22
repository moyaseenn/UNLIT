import json,io,contextlib,builtins
d=json.load(open('/Users/yaseenmo/Developer/unlit/src/content/deck/py1.json'))
S={s['id']:s for l in d for s in l['steps']+l['practice']}
P={
'0':['said = input()\nprint("[" + said + "]")','said=input()\nprint("[",said,"]")!'],
'1':['start = input("Route? ")\nend = input()\nprint(end + " <- " + start)','start=input("Route? ")\nend=input()\nprint(start+" <- "+end)!'],
'2':['before = int(input())\nnow = int(input())\nprint(now - before)','a=int(input())\nb=int(input())\nprint(a-b)!','a=input()\nb=input()\nprint(b-a)!'],
'4':['name = input()\nboxes = int(input())\neach = int(input())\nprint(name + ":" + str(boxes * each))'],
'b5':['first = input()\nsecond = input()\nprint(int(first + second) + 1)','a=int(input())\nb=int(input())\nprint(a+b+1)!','a=int(input())\nb=int(input())\nprint(int(str(a)+str(b))+1)!'],
'b3':['team = input("Team? ")\ntown = input("Town? ")\nprint(town)\nprint(team)','team = input("Team? ")\nprint(team)\ntown = input("Town? ")\nprint(town)!'],
'b4':['a = float(input())\nb = float(input())\nprint((a + b) / 2)','a = float(input())\nb = float(input())\nprint(a + b / 2)!','a = int(input())\nb = int(input())\nprint((a + b) / 2)!'],
}
def run(code,c):
    r=[json.loads(x) for x in c['setup'].split('\n')[1:] if x.startswith('"')]
    o=io.StringIO()
    def inp(q=''): o.write(q); return r.pop(0)
    try:
        with contextlib.redirect_stdout(o): exec(code,{'input':inp})
    except Exception as e: return repr(e)
    return o.getvalue()
for k,ps in P.items():
    s=S['65-input/'+k]
    for p in ps:
        bad=p.endswith('!'); p=p.rstrip('!') if bad else p
        fails=[(i+1,run(p,c)) for i,c in enumerate(s['checks']) if run(p,c).rstrip()!=c['want'].rstrip()]
        print(k,'should fail' if bad else 'should pass',fails[:2] or 'PASS')
