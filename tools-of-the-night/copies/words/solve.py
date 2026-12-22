import re
def solve(p, picks):
    s=open(p).read(); i=0
    def pick(m):
        nonlocal i
        r=picks[i](m.group(1),m.group(2)); i+=1
        return r
    s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> main\n',pick,s,flags=re.S)
    assert i==len(picks),(p,i)
    open(p,'w').write(s)
solve('src/stage/openers/ask.ts',[lambda a,b: b.replace('A slip of paper lies under the\n * code, you write on it and press Enter.','A slip of paper hangs on the\n * question, you write on it and press Enter.')])
def one(a,b):
    keep=b.split('/** what lies on the paper right now.')[0]
    return keep+a
def two(a,b):
    return a.replace('blocks(this.text, em, innerWidth - em * 2)','this.cuts(this.text, em)')
def three(a,b):
    a=a.replace("speech.say(this.voice, this.text, (at.x / innerWidth) * 2 - 1)","speech.say(this.voice, this.o.rows ? (this.text.split('\\n')[this.lines - 1] ?? '') : this.text, (at.x / innerWidth) * 2 - 1)")
    extra=[l for l in b.split('\n') if 'what a program prints is written down' in l or 'this.o.rows && s.t > 0.55' in l]
    assert len(extra)==2
    return a.replace("    // it goes along with whoever talks, also while it rolls up","\n".join(extra)+"\n    // it goes along with whoever talks, also while it rolls up")
solve('src/stage/say.ts',[one,two,three])
solve('src/stage/scene.ts',[lambda a,b: a.split('\n')[0]+'\n'+b.split('\n')[1]+'\n'])
