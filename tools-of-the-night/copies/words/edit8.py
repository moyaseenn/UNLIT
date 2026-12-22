def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/world/island.ts',[
("k.streetLamp(5.15, 0, 4.72, { h: 2.9, side: 1, r: 5 })","k.streetLamp(-5.15, 0, 4.72, { h: 2.9, side: -1, r: 5 }) /* at the left end: on the right the sign with the code comes down */"),
])
edit('src/render/paint/light.ts',[
("uniform float uAfar, uTown, uDusk; //","uniform float uAfar, uTown, uDusk, uHush; // uHush: 1 = something important hangs right in front of us (the sign with the code), and everything behind it lowers its voice. "),
("  o.dir = normalize(dir); o.amt = (amt + lan) * left;","  if (a.zone != ${ZONES - 1}) left *= 1. - .40 * uHush; // the last zone is what hangs in front\n  o.dir = normalize(dir); o.amt = (amt + lan) * left;"),
])
edit('src/render/ink.ts',[
("uTown: { value: 0.62 }, ","uTown: { value: 0.62 }, uHush: { value: 0 }, "),
])
edit('src/world/sign.ts',[
("'line#': ['#1b222c board',","'line#': ['#2f3947 board',"),
("this.bulbs.push(this.shade(put, [x, top - 0.24, out], s, 5))","this.bulbs.push(this.shade(put, [x, top - 0.24, out], s, 7.5))"),
])
edit('src/game/sign.ts',[
("    if (w.sign) w.sign.group.visible = !!w.easel && w.easel.up < 1\n","    if (w.sign) w.sign.group.visible = !!w.easel && w.easel.up < 1\n    w.ink.shared.uHush!.value = w.easel ? 1 - w.easel.up : 0 // the light moves over to the sign, so the eye does too\n"),
])
