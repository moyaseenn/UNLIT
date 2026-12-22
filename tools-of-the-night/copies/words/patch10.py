def edit(p, subs):
    s=open(p).read()
    for a,b in subs:
        assert s.count(a)==1,(p,s.count(a),a[:90]); s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('src/stage/room.ts',[
("/** Something nobody's words may cover. front: it hangs nearer to us than the paper, so a tail may pass behind it */\nexport interface Keep extends Rect { front?: boolean }",
 "/** Something nobody's words may cover. front: it hangs nearer to us than the paper, so a tail may pass behind it. area: room that something will need, so no paper lies there, and a tail may go through */\nexport interface Keep extends Rect { front?: boolean; area?: boolean }"),
("      for (const q of r.keep) if (p.x > q.x0 - half","      for (const q of r.keep) if (!q.area && p.x > q.x0 - half"),
])
edit('src/stage/scene.ts',[
("import type { Spot } from './room'","import type { Keep, Spot } from './room'"),
("  private free(): { keep: Rect[]; spare: { box: Rect; price: number }[] } {\n    const { stage, host } = this, p = stage.plan, who = host.people?.(), keep = [","  private free(): { keep: Keep[]; spare: { box: Rect; price: number }[] } {\n    const { stage, host } = this, p = stage.plan, who = host.people?.(), keep: Keep[] = ["),
("    } else if (this.hangs) keep.push(p.sign, p.says)\n","    } else if (this.hangs) keep.push(p.sign, { ...p.says, area: true }, ...this.small())\n"),
("  /** the whole picture, but for a bit of its edge */\n","""  /** The small boards under the sign, a box on the page for each line of them. Glim often talks about what they say, so not even its tail goes over a letter. */
  private small(): Rect[] {
    const { board } = this.host, h = this.stage.plan.tell, rows = board.low == null || !h ? [] : this.goal(this.night)?.rows ?? []
    return rows.flatMap((row, r) => {
      const from = row.findIndex(c => c.text.trim()), to = row.findLastIndex(c => c.text.trim()); if (from < 0) return []
      const a = board.spot(r, from), b = board.spot(r, to), half = (i: number): number => row[i]!.text.length * h * 0.42 + h * 0.1
      return [{ x0: a.x - half(from), y0: a.y - h * 0.75, x1: b.x + half(to), y1: a.y + h * 0.75 }]
    })
  }
  /** the whole picture, but for a bit of its edge */
"""),
])
