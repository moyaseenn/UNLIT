import re
s=open('src/world/answers.ts').read()
s=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> main\n', lambda m: m.group(1), s, flags=re.S)
a="(!text || last.col === b.col - 1) && last.box.look === look) {"
assert s.count(a)==1, s.count(a); s=s.replace(a,"(!text || last.col === b.col - 1) && last.box.look === look && last.box.coat === b.cell.coat) {")
a="look, words, fixed: !!b.ride }; out.push(box)"
assert s.count(a)==1; s=s.replace(a,"look, words, fixed: !!b.ride, coat: b.cell.coat }; out.push(box)")
open('src/world/answers.ts','w').write(s)
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:120])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/world/lanterns.ts',[
("words: { text: string; x: number; y: number; size: number }[]; fixed: boolean }","words: { text: string; x: number; y: number; size: number }[]; fixed: boolean; /** whose word it is when both of us wrote one: blue burns behind mint paper */ coat?: 'red' | 'blue' }"),
("b.w, b.h, b.look, 'b' + i, [b.x, b.y, OUT])))","b.w, b.h, b.look, 'b' + i, [b.x, b.y, OUT], b.coat === 'blue')))"),
("put => lantern(put, b.w, b.h, b.look)); this.write","put => lantern(put, b.w, b.h, b.look, '', [0, 0, 0], b.coat === 'blue')); this.write"),
])
edit('src/world/rack.ts',[
("glow: ['glass skin', { lines: 0, ink: 0.6 }],","glow: ['glass skin', { lines: 0, ink: 0.6 }], glowMint: ['lampMint skin', { lines: 0, ink: 0.6 }],"),
("look: Look, key = '', at: V3 = [0, 0, 0]): void {","look: Look, key = '', at: V3 = [0, 0, 0], mint = false): void {"),
("look === 'lit' ? 'glow' : look","look === 'lit' ? (mint ? 'glowMint' : 'glow') : look"),
])
