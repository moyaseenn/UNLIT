D='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
def ed(f,*prs):
    s=open(D+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:70],s.count(a)); s=s.replace(a,b)
    open(D+f,'w').write(s)
ed('light.ts',("float shadow, mat3 home){","float shadow, mat3 home, float wet){"),
 ("// black ink never catches the lamp, only a hint of what is round it","// thin black ink never catches the lamp, only a hint of what is round it; the thick black on lacquered wood (wet = 1) shines like the lacquer"),
 ("mirror * (1. - ink) * LAMP","mirror * (1. - ink * (1. - wet)) * LAMP"))
ed('gl.ts',("sh, transpose(mat3(viewMatrix)))), 1.); }","sh, transpose(mat3(viewMatrix)), uWet)), 1.); }"),("uniform float uHas, uSmooth, uMetal, uCut;","uniform float uHas, uSmooth, uMetal, uCut, uWet;"),("uCut: { value: gloss.cut },","uCut: { value: gloss.cut }, uWet: { value: gloss.wet ? 1 : 0 },"))
ed('gloss.ts',("rope: boolean; /** how deep","rope: boolean; /** thick black paint that shines like the lacquer beside it */ wet: boolean; /** how deep"),
 ("rope: f[2] === 'rope', cut:","rope: f[2] === 'rope', wet: /^(rim|stave)/.test(name), cut:"),("metal: false, rope: false, cut: .01 }","metal: false, rope: false, wet: false, cut: .01 }"))
ed('front.ts',("band([[2.67, .222], [2.758, .22], [2.78, .198], [2.76, -.02], [2.6, -.05]]","band([[2.67, .222], [2.742, .221], [2.766, .21], [2.78, .184], [2.784, .14], [2.76, -.02], [2.6, -.05]]"),
 ("return a < -50 ? q[1] > 2.6 ? .45 : .8 : 1 } })","return (a < -50 ? q[1] > 2.6 ? .45 : .8 : 1) * mix(.3, 1, clamp((q[1] - 2.1) / .1)) } })"),
 ("210], 5, 3), RED, { gloss: .3, ink: .06, crease: 40 })","210], 5, 3), RED, { gloss: .3, ink: .06, crease: 40, inkAt: q => mix(.3, 1, clamp((q[1] - 2.15) / .1)) })"))
ed('stone.ts',("[[[556, 594.6, .8], [580, 596.2, 1.7], [610, 597.4, 1.6], [640, 598.2, 1.8]], [[697, 598.6, 1.8], [730, 598.9, 1.6], [764, 598.6, 2], [796, 597.8, 1.7], [818, 597, 1.8]], [[872, 596, 1.6], [900, 594.6, 1.9], [928, 592.6, 1.6], [956, 590.4, 1.4]]]","[[[548, 591, 1], [580, 594.8, 1.9], [610, 596, 1.7], [646, 596.8, 1.9]], [[690, 597.2, 1.9], [730, 597.5, 1.7], [764, 597.2, 2.1], [796, 596.4, 1.8], [824, 595.4, 1.9]], [[864, 594.8, 1.8], [900, 593.2, 2], [928, 591.2, 1.7], [962, 588.6, 1.5]]]"),
 ("s([[704, 602, 18], [707, 618, 22], [704, 634, 14]], '#c58a4c', .95, DAMP).s([[701, 604, 11], [702, 618, 12]], '#bd7f41', .7, DAMP)","s([[702, 604, 26], [704, 620, 30], [700, 640, 20]], '#cb9354', .85, BIG).s([[698, 604, 18], [699, 618, 20], [696, 632, 14]], '#c2874a', .8, DAMP)"),
 ("s([[812, 600, 15], [811, 618, 17], [809, 640, 13]], '#c68a4d', .9, DAMP).s([[809, 650, 9], [806, 684, 9], [803, 712, 14], [799, 750, 17]], '#d0924f', .9, RUN)","s([[809, 602, 24], [808, 620, 26], [805, 644, 18]], '#cd9658', .85, BIG).s([[812, 604, 14], [811, 620, 15]], '#c4874a', .7, DAMP).s([[806, 650, 12], [803, 684, 12], [799, 712, 18], [795, 750, 22]], '#d19653', .85, BIG)"),
 ("s([[878, 604, 15], [880, 618, 15], [876, 634, 10]], '#c58c4b', .92, DAMP)","s([[876, 604, 24], [878, 620, 26], [874, 640, 18]], '#cc9656', .85, BIG).s([[872, 606, 14], [873, 620, 14]], '#c2874a', .75, DAMP)"),
 ("s([[868, 706, 12], [864, 730, 15], [860, 752, 16]], '#d1934f', .9, RUN)","s([[868, 700, 14], [864, 730, 20], [860, 752, 22]], '#d29855', .85, BIG)"),
 ("s([[559, 602, 18], [562, 622, 18], [558, 642, 14]], '#c68a4c', .92, DAMP)","s([[561, 602, 24], [564, 622, 26], [560, 644, 18]], '#cd9556', .85, BIG).s([[557, 606, 13], [558, 624, 13]], '#c2874a', .7, DAMP)"))
