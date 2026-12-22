# turns a program into steps of real keys: what somebody types when the editor indents by itself
import sys
code=sys.stdin.read().rstrip('\n').split('\n'); out=[]; ind=0
for i,l in enumerate(code):
    want=(len(l)-len(l.lstrip()))//4; t=l.strip()
    if i:
        out.append('key Enter')
        for _ in range(max(0,ind-want)): out.append('key Backspace')
    out.append('type '+t); ind=want+(1 if t.endswith(':') else 0)
print('; '.join(out))
