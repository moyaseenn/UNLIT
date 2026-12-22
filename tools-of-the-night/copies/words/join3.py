import re
def pick(p, choose):
    s=open(p).read(); n=[0]
    def f(m):
        r=choose(n[0], m.group(1), m.group(2)); n[0]+=1; return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> live/play\n', f, s, flags=re.S)
    open(p,'w').write(s); print(p, n[0])
pick('src/game/door.ts', lambda i,a,b: a+b)
pick('src/stage/floor.ts', lambda i,a,b: b+a.replace("    stage.prompt([{ key: 'Enter', label: 'Climb it', run: () => this.s.hurry() }])\n",""))
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:110])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/stage/floor.ts',[
("""      stage.listening = true
      s.owner(spec.ask)
      stage.prompt([{ key: 'Enter', label: 'Go on', run: () => s.hurry() }])
      try {
        await s.rest(readingTime(spec.ask) + 700)
      } finally {
        stage.listening = false
        stage.prompt([])
        stage.owner.hide()
      }
""","""      stage.listening = true
      s.owner(spec.ask)
      try {
        await s.stay()
      } finally {
        stage.listening = false
        stage.owner.hide()
      }
"""),
])
