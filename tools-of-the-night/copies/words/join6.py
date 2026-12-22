import re
def pick(p, choose, name='main'):
    s=open(p).read(); n=[0]
    def f(m):
        r=choose(n[0], m.group(1), m.group(2)); n[0]+=1; return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> '+re.escape(name)+r'\n', f, s, flags=re.S)
    open(p,'w').write(s); print(p, n[0])
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:120])
        s=s.replace(a,b)
    open(p,'w').write(s)
pick('src/game/door.ts', lambda i,a,b: a.split("    owner.voice")[0]+b)
pick('src/stage/editor.ts', lambda i,a,b: a+"import { typed } from './typed'\n")
def say(i,a,b):
    if i==0: return "import { speech } from '../audio/speech'\n"+a
    if i==1: return "    if (fresh) { this.p.replaceChildren(words(text)); speech.say(o.voice ?? 'owner', text, ((typeof at === 'function' ? at() : at).x / innerWidth) * 2 - 1) }\n    this.again()\n"
    return a.replace("    this.up = false\n","    this.up = false\n    speech.hush(this.o.voice ?? 'owner')\n")
pick('src/stage/say.ts', say)
def isl(i,a,b):
    lamp=a.split("\n")[1]
    return b.split("\n")[0]+"\n"+lamp+"\n"
pick('src/world/island.ts', isl)
def world(i,a,b):
    if i==0: return "  /** the flame in our lantern, or out on the code */\n  readonly glim: Glim\n  private lamp: Lamp = { wick: new Vector3(), up: new Vector3(0, 1, 0) }\n"+b
    if i==1: return a+"    this.boats?.update(dt)\n"
    return b.replace("lantern: k.group.visible ? k.light : null","lantern: k.group.visible ? this.gather(dt) : null")
pick('src/world/world.ts', world)
s=open('src/world/world.ts').read()
i=s.index("  /** Moths circle the lantern. While somebody reads"); j=s.index("  /** People on the pier",i)
s=s[:i]+"""  /** Where the small moths gather: at the flame. While somebody reads they stay behind her, close to the wall, or they'd fly right through the code. */
  private gather(dt: number): Vector3 {
    const s = this.shot, m = this.swarm
    if (s.k === 'stage' && !s.lens) { const [x, y] = spots(s.climb, this.island.lots[s.lot]!.flip).you; P1.set(...this.out(this.lot(s.lot), x - 0.95, y + 2.05, 0.3)) } else P1.copy(this.glim.moths)
    return m.distanceToSquared(P1) > 400 ? m.copy(P1) : m.lerp(P1, s.k === 'stage' ? Math.min(1, dt * 2.5) : 1)
  }
  private readonly swarm = new Vector3()
"""+s[j:]
open('src/world/world.ts','w').write(s)
