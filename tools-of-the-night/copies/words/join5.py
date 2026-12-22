import re
def pick(p, choose, name):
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
F='live/flame'
pick('src/stage/floor.ts', lambda i,a,b: "      stage.flame.show(false)\n      await this.s.home()\n", F)
pick('src/stage/perform.ts', lambda i,a,b: a+"        const on = this.over(m.line, e.c0, e.c1)\n        if (on) void flame.go(on.x, on.y, ms * 0.3)\n", F)
pick('src/stage/scene.ts', lambda i,a,b: a, F)
def world(i,a,b):
    return a if i==0 else b
pick('src/world/world.ts', world, F)
edit('src/stage/scene.ts',[
("""  private mouth = (): Spot => {
    const f = this.stage.flame
    return { x: f.x, y: f.y - f.size * 0.5 }
  }
""","""  private mouth = (): Spot => this.stage.flame.mouth()
"""),
("""    this.saying = { text, leave }
    stage.owner.hide()
""","""    if (!stage.glim.up || this.saying?.text !== text) stage.flame.talk(text)
    this.saying = { text, leave }
    stage.owner.hide()
"""),
])
s=open('src/world/world.ts').read()
a=s.index("  /** Where Glim is while the lantern is empty: on the sign with the code, in the world. Its light is there then. */")
b=s.index("  private around(dt: number): void {")
c=s.rfind("  /**",a,b)
print(repr(s[a:b][-420:]))
s=s[:a]+s[c:] if c>a else s[:a]+s[b:]
s=s.replace("near ? (this.flame ? FLAME.set(...this.flame) : this.kid.light) : null","near ? this.kid.light : null")
s=s.replace(", SHOWN = new Vector3(), FLAME = new Vector3(), GLOW = new Vector3()",", SHOWN = new Vector3()")
open('src/world/world.ts','w').write(s)
s=open('src/game/door.ts').read()
s=s.replace("    w.flame = f.out ? w.before(f.x, f.y, 3.45) : null\n","").replace("talk(); owner.voice = 0; w.flame = null; w.raise = 0;","talk(); owner.voice = 0; w.raise = 0;").replace("    const up = stage.owner.up, f = stage.flame\n","    const up = stage.owner.up\n")
open('src/game/door.ts','w').write(s)
