def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:140])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/game/hint.ts', [
 ("/** gone: how far it hangs from its own place right now, because something else needs that one. to: where it's going */\ninterface Hint { el: HTMLElement; at: () => V3 | null; on: boolean; up: boolean;",
  "/** under: it lies under its place and not over it. gone: how far it is from its own place right now, because something else needs that one. to: where it's going */\ninterface Hint { el: HTMLElement; at: () => V3 | null; on: boolean; up: boolean; under: boolean;"),
 (" * The shortest way out of everybody's way: sideways or up, so that this box lies on none of the others and stays in the picture. It stays where it has gone\n",
  " * The shortest way out of everybody's way: sideways, or up (down for one that lies under us), so that this box lies on none of the others and stays in the picture. It stays where it has gone\n"),
 ("export function aside(b: Rect, taken: readonly Rect[], was: { x: number; y: number }, size: { w: number; h: number }, air = 8): { x: number; y: number } {",
  "export function aside(b: Rect, taken: readonly Rect[], was: { x: number; y: number }, size: { w: number; h: number }, under = false, air = 8): { x: number; y: number } {"),
 ("Y.push(r.y0 - air - b.y1) }", "Y.push(under ? r.y1 + air - b.y0 : r.y0 - air - b.y1) }"),
 ("    if (y > 0 || b.x0 + x < 8 || b.x1 + x > size.w - 8 || b.y0 + y < 8) continue\n", "    if ((under ? y < 0 : y > 0) || b.x0 + x < 8 || b.x1 + x > size.w - 8 || b.y0 + y < 8 || b.y1 + y > size.h - 8) continue\n"),
 ("  /** big: for the one key somebody has to see who has never played anything */\n  show(id: string, at: () => V3 | null, keys: string[], label = '', big = false): void {",
  "  /** big: for the one key somebody has to see who has never played anything. under: it lies under that place and not over it */\n  show(id: string, at: () => V3 | null, keys: string[], label = '', big = false, under = false): void {"),
 ("on: false, up: false, gone:", "on: false, up: false, under, gone:"),
 ("    h.at = at\n", "    h.at = at; if (h.under !== under) { h.under = under; h.up = false }\n"),
 ("y = Math.max(8, q.y - high)\n", "y = h.under ? Math.min(innerHeight - high - 8, q.y) : Math.max(8, q.y - high)\n"),
 ("h.to, { w: innerWidth, h: innerHeight })", "h.to, { w: innerWidth, h: innerHeight }, h.under)"),
])
s=open('src/game/game.ts').read()
a="    const { id } = w.island.lots[here.i]!, me = w.kid.group.position // like every key, right over her head\n    this.hints.show('door', () => [me.x, me.y + OVER, me.z], ['Enter'],"
assert s.count(a)==1
s=s.replace(a,"    // On the street it lies on the ground right before her feet: over her head hang the name of the house, its lamp and what its owner says. Up on a floor it hangs over her head like every key.\n    const { id } = w.island.lots[here.i]!, me = w.kid.group.position, low = here.climb === 0\n    this.hints.show('door', () => (low ? [me.x, w.body.y - 0.12, me.z] : [me.x, me.y + OVER, me.z]), ['Enter'],")
b="this.doorstep.label(here.i, here.climb), !this.book.seen('door'))"
assert s.count(b)==1
s=s.replace(b,"this.doorstep.label(here.i, here.climb), !this.book.seen('door'), low)")
c="...lamps(w, i), ...[i - 1, i, i + 1].flatMap(n => names(w, n)), "
assert s.count(c)==1
s=s.replace(c,"...lamps(w, i), ...[i - 1, i, i + 1].flatMap(n => names(w, n)), ...([0, 1, 2, 3] as const).flatMap(n => (n < w.level(i) ? w.answer(i, n).front ?? [] : [])), ")
open('src/game/game.ts','w').write(s)
print('ok')
