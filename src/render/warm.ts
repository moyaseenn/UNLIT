/**
 * Every shader is built and drawn with once before somebody plays, and then stays. So none is ever built in the middle of a run.
 *
 * What it's for: a shader takes 30 to 100 milliseconds on a fast Mac and much longer on a weak laptop, and nothing moves while the browser waits for it. There are two moments where that
 * used to happen. When something was drawn for the first time, and when the picture got finer or coarser (ink.setLevel), because then everything draws in another way and needs other
 * shaders, all of them in one picture.
 *
 * How it works: a KIND is everything that shares one shader, so the same two texts with the same marks of its own (defines). For each kind that follows how fine we draw there are three
 * TWINS, one for each way to draw. They hang nowhere in the town. They only keep their shader alive: three.js looks for a finished one before it builds one. The browser is asked for them
 * two at a time, and builds them next to everything else. Each that's ready is drawn once, into a picture four dots wide of the same sort as the real one, because Direct3D (that's every
 * Windows laptop) finishes a shader only when it knows what it's drawn into. The numbers and where they come from: docs/research/real/smooth-to-play.md.
 *
 * Whoever adds a material has nothing to do. ink.worldMaterial, ink.paintMaterial and ink.follow report it here, and everything else that hangs in the world is found by look().
 * Something of a new kind that turns up later isn't drawn until its shader is there, that's a few pictures. Check: node tools/watch/shaders.mjs, it lists every shader built after the title.
 */
import {
  BufferAttribute, BufferGeometry, DepthTexture, Material, Mesh, NearestFilter, LinearFilter, OrthographicCamera, RawShaderMaterial, RGBAFormat, Scene, UnsignedByteType, UnsignedIntType, WebGLRenderTarget,
  type Object3D, type WebGLRenderer,
} from 'three'

/** With hatching, plain, and without the small marks on things. */
export type Way = 'fine' | 'plain' | 'lite'
const WAYS: readonly Way[] = ['fine', 'plain', 'lite']
const MARKS: Record<Way, Record<string, number>> = { fine: { FINE: 1 }, plain: {}, lite: { LITE: 1 } }

const own = (m: RawShaderMaterial): Record<string, unknown> => { const { FINE: _f, LITE: _l, ...rest } = (m.defines ?? {}) as Record<string, unknown>; return rest }
/** From now on it draws this way. Its own marks come first, always: for three.js another order is another shader. */
export function dress(m: RawShaderMaterial, way: Way): void { m.defines = { ...own(m), ...MARKS[way] } }

interface Twin { m: RawShaderMaterial; way: Way | null; state: 'new' | 'asked' | 'ready' }
interface Kind { of: RawShaderMaterial; shape: BufferGeometry | null; /** drawn over the whole picture, into a picture without depth */ flat: boolean; twins: Twin[] }

/** the longest anything waits for its shader, in milliseconds. After that it's drawn anyway, and the picture stops until it's there */
const PATIENCE = 8000

export class Warm {
  private kinds = new Map<string, Kind>()
  private texts = new Map<string, number>()
  /** still to be asked for, still to be drawn with */
  private line: Twin[] = []
  private asked: Twin[] = []
  private of = new Map<Twin, Kind>()
  /** things of a kind that came late, which one, and since when they wait */
  private held = new Map<RawShaderMaterial, { kind: Kind; since: number }>()
  private hidden: RawShaderMaterial[] = []
  /** the first picture has been drawn */
  private open = false
  private scene = new Scene(); private camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private one = new BufferGeometry(); private mesh = new Mesh(this.one)
  private world: WebGLRenderTarget; private page: WebGLRenderTarget
  /** how it draws right now, asked by ink.ts */
  way: Way = 'fine'

  constructor(private gl: WebGLRenderer) {
    this.one.setAttribute('position', new BufferAttribute(new Float32Array(9), 3)); this.mesh.frustumCulled = false; this.scene.add(this.mesh); this.scene.matrixWorldAutoUpdate = false
    const as = { minFilter: NearestFilter, magFilter: NearestFilter, format: RGBAFormat, type: UnsignedByteType } as const
    this.world = new WebGLRenderTarget(4, 4, { ...as, count: 2 }); const d = new DepthTexture(4, 4, UnsignedIntType); d.minFilter = d.magFilter = NearestFilter; this.world.depthTexture = d
    this.page = new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })
  }

  private idOf(text: string): number { let n = this.texts.get(text); if (n === undefined) this.texts.set(text, (n = this.texts.size)); return n }
  /** There is something that's drawn like this. follows: it changes with how fine we draw. shape: what it's drawn on, if that's known already. */
  know(m: RawShaderMaterial, o: { follows?: boolean; shape?: BufferGeometry; flat?: boolean } = {}): void {
    const key = `${this.idOf(m.vertexShader)} ${this.idOf(m.fragmentShader)} ${o.follows ? 'all' : 'one'} ${JSON.stringify(o.follows ? own(m) : m.defines ?? {})}`
    const old = this.kinds.get(key); if (old) { old.shape ??= o.shape ?? null; if (this.open && !this.usable(old)) this.held.set(m, { kind: old, since: performance.now() }); return }
    const kind: Kind = { of: m, shape: o.shape ?? null, flat: !!o.flat, twins: [] }; this.kinds.set(key, kind)
    for (const way of o.follows ? [this.way, ...WAYS.filter(w => w !== this.way)] : [null]) {
      const t: Twin = { m: this.twin(m, way), way, state: 'new' }; kind.twins.push(t); this.of.set(t, kind); this.line.push(t)
    }
    if (this.open) this.held.set(m, { kind, since: performance.now() })
  }
  /** its shader is there for the way we draw right now */
  private usable(k: Kind): boolean { return k.twins.every(t => t.state === 'ready' || (t.way !== null && t.way !== this.way)) }
  /** The same thing once more, with the same light and paint, only made for another way to draw. */
  private twin(m: RawShaderMaterial, way: Way | null): RawShaderMaterial {
    const t = new RawShaderMaterial(); Material.prototype.copy.call(t, m)
    t.glslVersion = m.glslVersion; t.vertexShader = m.vertexShader; t.fragmentShader = m.fragmentShader; t.uniforms = m.uniforms; t.visible = true
    if (way) { t.defines = own(m) as Record<string, number>; dress(t, way) } else t.defines = { ...m.defines }
    return t
  }
  /** Everything that hangs in there, seen or not. */
  look(scene: Object3D, follows: (m: RawShaderMaterial) => boolean, but: RawShaderMaterial | null = null): void {
    scene.traverse(o => { const mesh = o as Mesh; if (!mesh.isMesh) return; for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) if (m instanceof RawShaderMaterial && m !== but) this.know(m, { follows: follows(m), shape: mesh.geometry }) })
  }

  /** The next ones of these are asked for. The browser builds them on its own, beside the page. */
  private ask(most: number, only?: (t: Twin) => boolean): void {
    for (let i = 0; i < this.line.length && most > 0;) {
      const t = this.line[i]!; if (only && !only(t)) { i++; continue }
      this.line.splice(i, 1); this.mesh.geometry = this.one; this.mesh.material = t.m; this.gl.compile(this.scene, this.camera); t.state = 'asked'; this.asked.push(t); most--
    }
  }
  private built(t: Twin): boolean { const p = (this.gl.properties.get(t.m) as { currentProgram?: { isReady(): boolean } }).currentProgram; return !p || p.isReady() }
  /** Drawn with once. */
  private draw(t: Twin): void {
    const kind = this.of.get(t)!, shape = kind.shape; let g: BufferGeometry = this.one
    if (shape && (shape.index?.count ?? shape.getAttribute('position')?.count ?? 0) > 2) { g = new BufferGeometry(); g.attributes = shape.attributes; g.index = shape.index; g.setDrawRange(0, 3) } // one triangle of the real thing, laid out in memory like all of it
    this.mesh.geometry = g; this.mesh.material = t.m; this.gl.setRenderTarget(kind.flat ? this.page : this.world); this.gl.render(this.scene, this.camera); this.gl.setRenderTarget(null)
    this.mesh.geometry = this.one; t.state = 'ready'; t.m.uniforms = {}; this.asked.splice(this.asked.indexOf(t), 1)
    if (this.held.size && this.usable(kind)) for (const [m, h] of this.held) if (h.kind === kind) this.held.delete(m)
  }

  /** All shaders for this way to draw are there and have been drawn with. Before the first picture that's nobody's business: whatever is set then is built first. */
  ready(way: Way): boolean { if (!this.open) return true; for (const k of this.kinds.values()) for (const t of k.twins) if (t.way === way && t.state !== 'ready') return false; return true }
  /** how many still have to be built or drawn with */
  get left(): number { return this.line.length + this.asked.length }

  /** Asked for as early as possible, long before the first picture: what has to be there for it. */
  early(): void { this.ask(99, t => t.way === null || t.way === this.way) }
  /** Waits until everything the first picture needs is there, without stopping the page, and draws with it once. */
  async first(): Promise<void> {
    this.early(); const from = performance.now(), mine = (): Twin[] => this.asked.filter(t => t.way === null || t.way === this.way)
    for (let all = mine(); all.length; all = mine()) {
      const t = all.find(q => this.built(q)) ?? (performance.now() - from > 60_000 ? all[0]! : null)
      if (t) this.draw(t); else await new Promise(done => setTimeout(done, 8))
    }
    this.open = true
  }

  private turn = 0
  /** One bite of the rest, with every picture. busy: somebody is running about, so it takes its time. */
  tick(busy: boolean): void {
    this.open = true; if (!this.left) return
    this.turn++; const one = this.asked[this.turn % Math.max(1, this.asked.length)], now = one && this.built(one) ? one : null // (it's asked about one in every picture: looking up whether it's ready waits for nothing, but it isn't free either)
    if (now && (!busy || this.turn % 3 === 0)) { this.draw(now); return }
    if (this.asked.length < 4) this.ask(this.held.size ? 3 : 1)
  }

  /** Right before the world is drawn and right after it: what has no shader yet isn't drawn, or the picture would stop for it. */
  hide(): void { if (!this.held.size) return; const now = performance.now(); for (const [m, { since }] of this.held) { if (now - since > PATIENCE) { this.held.delete(m); continue } if (m.visible) { m.visible = false; this.hidden.push(m) } } }
  show(): void { if (!this.hidden.length) return; for (const m of this.hidden) m.visible = true; this.hidden.length = 0 }
}
