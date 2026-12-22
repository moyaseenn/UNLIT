root='/Users/yaseenmo/Developer/unlit-try/live/words/src/'
def edit(name, pairs):
    p=root+name; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(name,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)
edit('world/scrap.ts',[
("import { PAPER } from '../render/ink'\n","import { PAPER } from '../render/ink'\nimport { paint } from '../render/paint/colours'\n"),
("const OWN = 5\n","const OWN = 5\n/** The slip an answer is written on has another one, so it has its outline on the paper it hangs on too. */\nconst SLIP = 245\n"),
("export interface Corner {","""/** A slip that hangs on the sheet, in dots of the page. x, y: its middle. turn: clockwise. open: how far it has come down, 0 to 1. right: it's golden, because that was right. */
export interface Slip { x: number; y: number; w: number; h: number; turn: number; open: number; right: boolean }
export interface Corner {"""),
("""  /** where it is on the page, for the pen */
  box: Rect | null = null
""","""  /** where it is on the page, for the pen */
  box: Rect | null = null
  /** the slip an answer is written on, its corners, what it was cut for, and where it is */
  private slip: Mesh<BufferGeometry>; private bit: Corner[] = []; private bitFor = ''; private bitAt: Rect | null = null
  /** the middle of the sheet, in its own metres */
  private mid = { x: 0, y: 0 }
"""),
("    this.group.add(this.mesh); world.scene.add(this.group);","    this.slip = new Mesh(new BufferGeometry(), world.paint!.solid); this.slip.frustumCulled = false; this.slip.visible = false\n    this.group.add(this.mesh, this.slip); world.scene.add(this.group);"),
("const { ink } = this.world, b = this.box, pen","const { ink } = this.world, a = this.box, c = this.bitAt, b = a && c ? { x0: Math.min(a.x0, c.x0), y0: Math.min(a.y0, c.y0), x1: Math.max(a.x1, c.x1), y1: Math.max(a.y1, c.y1) } : (a ?? c), pen"),
("    if (key === this.last || !this.mesh.visible) return\n    this.last = key\n","    if (key === this.last || !this.mesh.visible) return\n    this.last = key; this.mid = { x: (o.x - innerWidth / 2) / DOTS + this.w / 2, y: (innerHeight / 2 - o.y) / DOTS - this.h / 2 }\n"),
("  hide(): void { this.mesh.visible = false; this.box = null; this.last = '' }\n","""  hide(): void { this.mesh.visible = false; this.box = null; this.last = '' }

  /** Hang the slip there, for one picture, or none. It's cut out of the same paper, anew whenever it has another size: somebody writes on it, and it grows. */
  note(o: Slip | null): void {
    this.slip.visible = !!o && o.open > 0.02; if (!o || !this.slip.visible) { this.bitAt = null; return }
    const W = o.w / DOTS, H = o.h / DOTS, to = `${Math.round(o.w)} ${Math.round(o.h)} ${o.right}`
    if (to !== this.bitFor) {
      this.bitFor = to; const c = cutPaper(W, H, 'up', 7); this.bit = c.flat; this.slip.geometry.dispose(); this.slip.geometry = dressed(c.uv, c.idx, 7, SLIP, 3)
      if (o.right) { const A = this.slip.geometry.getAttribute('aA'), gold = paint('#ffd35c'); for (let i = 0; i < A.count; i++) A.setX(i, gold) }
    }
    const at = this.slip.geometry.attributes, P = at.position!.array as Float32Array, N = at.normal!.array as Int8Array, cx = (o.x - innerWidth / 2) / DOTS, cy = (innerHeight / 2 - o.y) / DOTS, c = Math.cos(o.turn), s = Math.sin(o.turn)
    // It lies in front of the sheet, also where that bends towards us. What is nearer to the lens looks bigger, so it's made that much smaller.
    const on = (x: number): number => (this.box ? this.lift(Math.max(-this.w / 2, Math.min(this.w / 2, x - this.mid.x)), Math.max(-this.h / 2, cy + H / 2 - this.mid.y)) : 0)
    const deep = 0.07 + Math.max(0, on(cx - W / 2), on(cx), on(cx + W / 2)), q = 1 - (deep * 2 * Math.tan((this.world.camera.fov * Math.PI) / 360) * DOTS) / innerHeight
    this.bit.forEach((v, i) => {
      const y = H / 2 - (H / 2 - v.y) * o.open, nx = v.nx - v.gx * v.nz, ny = v.ny - v.gy * v.nz, l = 127 / (Math.hypot(nx, ny, v.nz) || 1)
      P[i * 3] = (cx + v.x * c + y * s) * q; P[i * 3 + 1] = (cy - v.x * s + y * c) * q; P[i * 3 + 2] = deep + v.z + v.off
      N[i * 4] = (nx * c + ny * s) * l; N[i * 4 + 1] = (ny * c - nx * s) * l; N[i * 4 + 2] = v.nz * l
    })
    at.position!.needsUpdate = at.normal!.needsUpdate = true
    this.bitAt = { x0: o.x - o.w / 2, y0: o.y - o.h / 2, x1: o.x + o.w / 2, y1: o.y + o.h / 2 }
  }
"""),
("dispose(): void { this.mesh.geometry.dispose();","dispose(): void { this.mesh.geometry.dispose(); this.slip.geometry.dispose();"),
])
edit('stage/say.ts',[
("  hide(): void\n}\nexport const press","  hide(): void\n  /** the slip an answer is written on, in dots of the page. x, y: its middle */\n  note(o: { x: number; y: number; w: number; h: number; turn: number; open: number; right: boolean } | null): void\n}\nexport const press"),
("  now?.by.draw(now, dt)\n}\n","""  now?.by.draw(now, dt)
  slips()
}
/** The slip with an answer. It hangs on a paper, between two papers it hangs still, and it's painted wherever the page has it in this picture, also on its way in and out. */
let slip: HTMLElement | null = null
function slips(): void {
  if (!slip || !press.paper) return
  if (!slip.isConnected) { slip = null; press.paper.note(null); return }
  if ('held' in slip.dataset) for (const a of slip.getAnimations()) a.cancel() // (it comes with the paper and not by itself)
  const { left, right, top, bottom } = slip.getBoundingClientRect(), { transform, opacity } = getComputedStyle(slip), m = new DOMMatrix(transform)
  press.paper.note({ x: (left + right) / 2, y: (top + bottom) / 2, w: slip.offsetWidth, h: slip.offsetHeight, turn: Math.atan2(m.b, m.a), open: Number(opacity), right: slip.classList.contains('right') })
}
"""),
("if (this.slip?.el.isConnected && this.slip.el.matches('.right, .wrong')) this.carries(this.slip.el)","if (this.slip?.el.isConnected && this.slip.el.matches('.right, .wrong') && !this.slip.el.style.transform) this.carries(this.slip.el)"),
("    if (this.slip) { delete this.slip.el.dataset.held; this.slip.el.style.opacity = '' }\n","    if (this.slip) { delete this.slip.el.dataset.held; if (!this.slip.el.style.transform) this.slip.el.style.opacity = '' } // (one that's on its way out goes on)\n"),
("el.dataset.held = ''; el.style.opacity = '0'\n","el.dataset.held = ''; el.style.opacity = '0'; slip = el; if (press.paper) el.dataset.cut = ''\n"),
])
edit('stage/say.css',[
("/* without the painted world","/* the slip with an answer is painted in the world too */\n.answer[data-cut] svg { visibility: hidden; }\n/* without the painted world"),
])
print('ok')
