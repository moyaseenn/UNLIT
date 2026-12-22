f='src/game/game.ts'; s=open(f).read()
a="""    const last = this.book.stand()
    if (at !== null) this.skipTo(at)
    else if (last && this.book.seen('opening') && ISLANDS.includes(last.island)) this.sail(last.island, last.lot, last.x, last.y)
    else { this.sail('saltwick'); this.world.put(this.world.lot(0).s - 4.4) }"""
b="""    const last = this.book.stand(), was = last && this.book.seen('opening') && ISLANDS.includes(last.island) ? last : null
    this.titling = at === null && !params.has('go') // the first picture is always the quay, wherever somebody stopped (front.ts)
    if (at !== null) this.skipTo(at)
    else if (was && (!this.titling || was.island === 'saltwick')) this.sail(was.island, was.lot, was.x, was.y)
    else { this.sail('saltwick'); this.world.put(this.world.lot(0).s - 4.4) }"""
assert a in s; s=s.replace(a,b)
a="      if (!params.has('go')) await front(this)\n"; assert a in s; s=s.replace(a,"      if (!params.has('go')) await front(this, was)\n")
a="    const w = this.world; if (!w.island || !this.book.seen('opening')) return\n"; assert a in s; s=s.replace(a,"    const w = this.world; if (!w.island || !this.book.seen('opening') || this.titling) return\n")
open(f,'w').write(s)

f='src/game/front.ts'; s=open(f).read()
a=s[s.index("export async function front(g: Game)"):s.index("  const title = new Title(")]
b="""/** further than this from the quay, in metres, and nobody can follow the camera any more */
const FAR = 45
/** was: where the player stopped the last time. The picture is always the same, the quay with whatever is alight there by now, because on the other islands the street runs round a shaft or a tower and nobody can stand back far enough to see letters over it. */
export async function front(g: Game, was: Stand | null = null): Promise<void> {
  const w = g.world, fresh = !g.book.seen('opening'), s = w.lot(3).s
  g.scene = true; g.titling = true; g.input.free = false; g.push = {}
  // before anything has happened every lamp in town is on
  if (fresh) w.island.lots.forEach((_, i) => w.light(i, 5, false))
  for (let i = 0; i <= 6; i++) w.raiseLot(i)
"""
s=s.replace(a,b)
a=s[s.index("  sound.play('letter', { n: 2 })\n"):]
b="""  sound.play('letter', { n: 2 })
  // from the quay to where they stopped is a flight along the street or, when it's far or on another island, a blink
  const far = !!was && (was.island !== w.island.id || Math.abs(w.body.x - s) > FAR)
  if (far) {
    await g.veil(1, 0.35); title.dispose(); w.moon.az = moon
    if (was.island !== w.island.id) g.sail(was.island, was.lot, was.x, was.y)
    w.go({ k: 'walk' }, 0.001); await g.wait(0.1); void g.veil(0, 0.6)
  } else {
    w.go({ k: 'walk' }, 1.6); void g.glide(1.4, u => { w.moon.az = -26 + (moon + 26) * u * u * (3 - 2 * u); for (let i = 0; i < 5; i++) title.light(i, 1 - Math.min(1, u * 1.6)) }).then(() => title.dispose())
  }
  g.input.let(); g.input.free = true; g.input.moved = false; g.push = null; g.titling = false
  if (!fresh) await g.wait(far ? 0.4 : 1.1)
}
"""
s=s.replace(a,b)
s=s.replace("import { Title } from '../world/title'\n","import { Title } from '../world/title'\nimport type { Stand } from './book'\n")
open(f,'w').write(s)
