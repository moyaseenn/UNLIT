def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1, (p, s.count(a), a[:100])
        s=s.replace(a,b)
    open(p,'w').write(s)
edit('src/stage/scene.ts',[
("  /** three real planks to jump on, when there is a world to stand them in */\n","""  /** the sign with the code comes down on its chains, or is hauled up. Resolves when it hangs still */
  sign?(down: boolean): Promise<void>
  /** the answer is right: the sign goes up, the picture opens, and the letters fly over to the house and get big */
  home?(): Promise<void>
  /** three real planks to jump on, when there is a world to stand them in */
"""),
])
edit('src/stage/floor.ts',[
("""      // Somebody who wrote here before comes back to their own lines, not to the small game before them.
      const well = spec.opener && s.host.draft(spec.id) === null ? await this.open() : true
""","""      // Somebody who wrote here before comes back to their own lines, not to the wish and the small game before them.
      const fresh = s.host.draft(spec.id) === null
      await this.greet(fresh)
      const well = spec.opener && fresh ? await this.open() : true
"""),
("""  // ---- before writing ----
""","""  // ---- before writing ----

  /** Whoever wants something says so first, and you look at each other. Then the sign with the code comes down. A key is enough to go on. */
  private async greet(fresh: boolean): Promise<void> {
    const { s } = this
    const { stage, spec, host } = s
    stage.editor.write('')
    host.board.want(null)
    host.board.got(null)
    if (fresh) {
      stage.listening = true
      s.owner(spec.ask)
      stage.prompt([{ key: 'Enter', label: 'Go on', run: () => s.hurry() }])
      try {
        await s.rest(readingTime(spec.ask) + 700)
      } finally {
        stage.listening = false
        stage.prompt([])
        stage.owner.hide()
      }
    }
    void host.sign?.(true)
  }
"""),
("""    s.owner(spec.ask)
    await s.arrive()
    this.busy = false
""","""    await s.arrive()
    this.busy = false
"""),
("""    host.board.solid(true)
    host.sound('lit')
    stage.flame.mood = 'proud'
    stage.flame.burst(stage.flame.x, stage.flame.y - 20, 18, 220)
    stage.prompt([{ key: 'Enter', label: 'Climb it', run: () => this.s.hurry() }])
    this.s.owner(spec.done)
    await this.s.rest(readingTime(spec.done) + 900)
""","""    host.board.solid(true)
    host.sound('lit')
    stage.flame.mood = 'proud'
    stage.flame.burst(stage.flame.x, stage.flame.y - 20, 18, 220)
    if (host.home) {
      // First the small letters under the sign, lit. Then the sign is out of the way and the whole house says it.
      await this.s.rest(this.fast ? 250 : 900)
      stage.order(null)
      stage.wire.clear()
      stage.nights.set(0)
      const lamp = host.lamp()
      void stage.flame.go(lamp.x, lamp.y, 420).then(() => stage.flame.show(false))
      await this.s.until(host.home())
    }
    stage.listening = true
    stage.prompt([{ key: 'Enter', label: 'Climb it', run: () => this.s.hurry() }])
    this.s.owner(spec.done)
    await this.s.rest(readingTime(spec.done) + 900)
"""),
("""      s.leave()
      s.perf.stop()
""","""      s.leave()
      stage.listening = false
      s.perf.stop()
"""),
])
edit('src/game/door.ts',[
("""    keep: (id, code) => { last = code; g.book.keep(id, code) },
""","""    keep: (id, code) => { last = code; g.book.keep(id, code) },
    sign: down => { w.haul(!down); return g.wait(0.72) },
    home: () => { w.haul(true); w.go({ k: 'stage', lot: i, climb, view: 'house' }, 1.25); return g.wait(1.3) },
"""),
])
edit('src/stage/plan.ts',[("    floor: h * 0.82,\n","    floor: h * 0.865,\n")])
