import re
p='/Users/yaseenmo/Developer/unlit/src/content/skills/ai.ts'
t=open(p).read()
m={'65.bool.andor':'65.bool.join','65.bool.not':'65.bool.join','65.class.make':'65.obj.method','65.dict.get':'65.dict.look','65.dict.set':'65.dict.change','65.dict.loop':'65.dict.walk','65.float.equal':'65.bit.drift','65.grid.neighbours':'65.grid.near','65.grid.read':'65.grid.cell','65.if.elif':'65.if.chain','65.list.copy':'65.mem.copy','65.loop.all':'65.loop.flag','65.loop.list':'65.loop.each','65.math.abs':'base.number.apart','65.math.divide':'65.num.divide','65.random.choice':'65.rand.draw','65.random.number':'65.rand.draw','65.random.seed':'65.rand.seed','65.text.methods':'65.text.find','65.text.split':'65.word.clean','65.tuple.make':'65.tuple.pair','65.var.update':'65.name.update','66.recursion.base':'65.echo.stop','66.recursion.tree':'65.echo.inside','66.tree.walk':'65.echo.inside','66.set.seen':'65.word.set','66.set.join':'65.word.set'}
out=[]
for line in t.split('\n'):
    if 'ai.queens.count' in line and "can:" in line and "id: 'ai.queens.count'" in line: line=line.replace('65.loop.nested','65.nest.pairs')
    line=line.replace("'65.loop.nested'","'65.nest.trace'")
    for a,b in m.items(): line=line.replace(f"'{a}'",f"'{b}'")
    def ded(k):
        seen=[]
        for x in re.findall(r"'([^']+)'",k.group(2)):
            if x not in seen: seen.append(x)
        return k.group(1)+', '.join(f"'{x}'" for x in seen)+']'
    line=re.sub(r"(needs: \[)([^\]]*)\]",ded,line)
    out.append(line)
open(p,'w').write('\n'.join(out))
