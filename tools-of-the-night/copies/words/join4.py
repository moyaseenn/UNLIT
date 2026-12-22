import re
def pick(p, choose, name):
    s=open(p).read(); n=[0]
    def f(m):
        r=choose(n[0], m.group(1), m.group(2)); n[0]+=1; return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> '+re.escape(name)+r'\n', f, s, flags=re.S)
    open(p,'w').write(s); print(p, n[0])
def door(i,a,b):
    if i==0: return a.replace("board = w.answer(i, climb), before","before")
    return a.replace("view: 'house' }, 1.25); home = true;","view: 'house' }, 1.25); board.fly(); home = true;")
pick('src/game/door.ts', door, 'live/street')
def world(i,a,b):
    return b.replace("e = easelOf(s.climb, this.island.lots[s.lot]!.flip, this.frame)","e = easelOf(this.lensOf({ ...s, view: undefined }), this.frame)")
pick('src/world/world.ts', world, 'live/street')
