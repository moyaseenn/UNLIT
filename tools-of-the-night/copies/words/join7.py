import re
def pick(p, choose, name='main'):
    s=open(p).read(); n=[0]
    def f(m):
        r=choose(n[0], m.group(1), m.group(2)); n[0]+=1; return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> '+re.escape(name)+r'\n', f, s, flags=re.S)
    open(p,'w').write(s); print(p, n[0])
def door(i,a,b):
    if i==0: return "import { both, sig } from './both'\n".join(['',''])+a if False else a.replace("import { spots } from '../world/shot'\n","import { spots } from '../world/shot'\n")+b
    print('--A--\n'+a+'--B--\n'+b)
    return "    const sign = g.book.answers(plan.id)[climb]; if (sign && sig(sign) !== sig(board.shown)) board.keep(sign)\n"+a
pick('src/game/door.ts', door)
pick('src/stage/paper.ts', lambda i,a,b: b[:b.index("/** A balloon with its tail")])
