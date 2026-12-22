def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:120])
        s=s.replace(a,b)
    open(p,'w').write(s)

edit('src/stage/openers/carry.ts',[
("""  if (spec.tell[0]) s.glim(spec.tell[0])
  // The first words stay up while the flame sets off, so nobody has to wait for them.
  const [demo] = await Promise.all([s.until(s.demo(o.code)), s.rest(Math.min(1700, readingTime(spec.tell[0] ?? '')))])
""","""  // What it's about is said first and stays until it has been read, and then until there's something else to say.
  if (spec.tell[0]) s.glim(spec.tell[0])
  const [demo] = await Promise.all([s.until(s.demo(o.code)), spec.tell[0] ? s.stay() : null])
"""),
("""import { readingTime } from '../say'
""",""),
("""  s.glim(stop.pick === 'out' ? 'Round again, or out?' : 'Where do I go next?')
  // The way out of the program stands beside the question, or under it where the screen is narrow. Nothing lies over the code.
  const says = stage.glim.el, beside = says.offsetLeft + says.offsetWidth + size * 2.4
  const low = beside + size * 6 < stage.plan.w ? { x: beside, y: says.offsetTop + says.offsetHeight / 2 } : { x: s.below().x, y: stage.glim.bottom + size * 1.4 }
""","""  s.glim(stop.pick === 'out' ? 'Round again, or out?' : 'Where do I go next?')
  // The way out of the program stands beside the question, or under it where the screen is narrow. Nothing lies over the code.
  const says = stage.glim.box!, beside = says.x1 + size * 2.4
  const low = beside + size * 6 < stage.plan.w ? { x: beside, y: (says.y0 + says.y1) / 2 } : { x: s.below().x, y: says.y1 + size * 1.4 }
"""),
])
edit('src/stage/openers/point.ts',[
("""  if (spec.tell[0]) s.glim(spec.tell[0])
  const run = await s.until(s.demo(o.code))
""","""  if (spec.tell[0]) s.glim(spec.tell[0])
  const [run] = await Promise.all([s.until(s.demo(o.code)), spec.tell[0] ? s.stay() : null])
"""),
])
edit('src/stage/openers/argue.ts',[
("""  s.owner(o.claim)
  if (spec.tell[0]) s.glim(spec.tell[0])
""","""  // First what they believe, then what you can do about it.
  s.owner(o.claim)
  await s.stay()
  s.glim([spec.tell[0], asks(o) ? 'Ask for something where that goes wrong.' : 'Find a night where that goes wrong.'].filter(Boolean).join(' '))
"""),
("""    s.owner(TOLD_YOU[misses % TOLD_YOU.length]!)
    if (++misses === 3) s.glim(`Try \\`${o.proofs[0]}\\`.`)
    await s.rest(1500)
""","""    s.owner(TOLD_YOU[misses % TOLD_YOU.length]!)
    await s.stay()
    s.glim(++misses === 3 ? `Try \\`${o.proofs[0]}\\`.` : 'Another one, then.')
"""),
])
edit('src/stage/openers/set.ts',[
("""  stage.order(spec.job)
  s.owner(spec.ask)
  s.lanterns(night)
""","""  stage.order(spec.job)
  s.lanterns(night)
"""),
])
edit('src/stage/openers/tickets.ts',[
("""  s.glim(question)
  const low = s.below()
  const gap = size * 0.9
  const top = Math.max(low.y, stage.glim.bottom) + size * 0.55
  const wide = (text: string): number => (Math.max(...text.split('\\n').map(l => l.length)) * 0.6 + 2.9) * size
""","""  const low = s.below()
  const gap = size * 0.9
  const wide = (text: string): number => (Math.max(...text.split('\\n').map(l => l.length)) * 0.6 + 2.9) * size
"""),
("""  const row = order.reduce((w, i) => w + wide(options[i]!) + gap, 0) - gap <= end - low.x
  let x = low.x
""","""  const row = order.reduce((w, i) => w + wide(options[i]!) + gap, 0) - gap <= end - low.x, heights = options.map(tall)
  const top = s.asks(question, row ? Math.max(...heights) : heights.reduce((h, t) => h + t + size * 0.45, -size * 0.45)) + size * 0.55
  let x = low.x
"""),
])
edit('src/stage/openers/ask.ts',[
("""  s.glim(question)
  const low = s.below()
""","""  const top = s.asks(question, size * 2.2), low = s.below()
"""),
("""top:${Math.max(low.y, stage.glim.bottom) + size * 0.5}px""","""top:${top + size * 0.5}px"""),
])
edit('src/stage/scene.ts',[
("""  /** The code grew or moved: the same words, in the right place again. */""","""  /** Glim asks something, and under the words there's room for `high` pixels of answers. Gives back where they begin. */
  asks(text: string, high: number): number {
    const low = this.below(), { u } = this.stage.plan
    this.glim(text, high + u * 2)
    const b = this.stage.glim.box
    return b && b.y0 >= low.y - 1 ? b.y1 : low.y
  }

  /** The code grew or moved: the same words, in the right place again. */"""),
])
# write(): one after the other
edit('src/stage/floor.ts',[
("""    stage.onScrap = () => this.help()
    stage.order(spec.job)
    s.lanterns(0)
    await s.hang()
""","""    stage.onScrap = () => this.help()
    s.lanterns(0)
""") if False else ("""    stage.onScrap = () => this.help()
    stage.order(spec.job)
    s.lanterns(0)
    await this.hang()
    await this.unfold(spec.task.exercise)
    await s.arrive()
    this.busy = false
""","""    stage.onScrap = () => this.help()
    // Without a small game before it, Glim says the one new thing first. Then the paper with the job comes down, and it's your turn.
    const first = spec.opener ? undefined : spec.tell[0]
    if (!first) { stage.order(spec.job); s.lanterns(0) }
    await s.hang()
    await this.unfold(spec.task.exercise)
    await s.arrive()
    if (first) {
      s.glim(first)
      await s.stay()
      stage.glim.hide()
      stage.order(spec.job)
      s.lanterns(0)
    }
    this.busy = false
"""),
("""    if (!spec.opener && spec.tell[0]) s.glim(spec.tell[0])
""",""),
])
