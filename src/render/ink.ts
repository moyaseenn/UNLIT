// Owns the drawing: the flat-colour pass, the shadow strip, the inking pass, and how fine the
// picture is drawn on this particular computer.
import {
  BufferAttribute, BufferGeometry, Color, CustomBlending, DataTexture, DepthTexture, DoubleSide, FloatType, FrontSide, GLSL3, LinearFilter, Mesh, NearestFilter,
  OneFactor, OneMinusSrcAlphaFactor, ZeroFactor, OrthographicCamera, PerspectiveCamera, RawShaderMaterial, RedFormat, RepeatWrapping, RGBAFormat, Scene,
  UnsignedByteType, UnsignedIntType, Vector2, Vector3, Vector4, Matrix3, WebGLRenderer, WebGLRenderTarget, NoBlending, type Texture, type Object3D, type IUniform,
} from 'three'
import { FINAL_FRAG, HALO_FRAG, HALO_VERT, INK_FRAG, LAMPS, QUAD_VERT, SEA_FRAG, SEA_VERT, SHADOW_FRAG, SHADOW_VERT, WORLD_FRAG, WORLD_VERT, ZONES } from './shaders'
import { paletteTexture } from '../world/palette'
import { Glyphs } from './glyphs'
import { PAINT_FRAG, PAINT_VERT } from './paint/shaders'
import { PAINT_INK_FRAG } from './paint/ink'
import { sea } from '../physics/sea'
import { FLOATS, PAINT_SEA_FRAG, PAINT_SEA_VERT, ROADS } from './paint/sea'
import { paintsTexture } from './paint/colours'
import { Passers } from './paint/passers'
import { CARRIED } from './paint/light'
import { table } from './paint/names'
import { writingPaint } from './paint/writing'
import { harborWater } from './paint/harbor-water'
import { dress, Warm, type Way } from './warm'
import { castPicture } from './cast'
import { Sane } from './sane'
import type { Meter } from './pace'
import type { OwnSheets } from './paint/load'

/** Soft tiling noise, the only texture in the game that isn't drawn: it makes lines and edges waver. */
function noiseTexture(n = 128) {
  const lat = (freq: number, seed: number) => {
    let a = seed
    const r = () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 }
    const g = Array.from({ length: freq * freq }, r)
    return (x: number, y: number) => {
      const fx = x * freq, fy = y * freq, ix = Math.floor(fx), iy = Math.floor(fy)
      const sx = (t: number) => t * t * (3 - 2 * t), tx = sx(fx - ix), ty = sx(fy - iy)
      const at = (i: number, j: number) => g[((iy + j) % freq) * freq + ((ix + i) % freq)]!
      return (at(0, 0) * (1 - tx) + at(1, 0) * tx) * (1 - ty) + (at(0, 1) * (1 - tx) + at(1, 1) * tx) * ty
    }
  }
  const o = [lat(8, 3), lat(16, 11), lat(32, 29)]
  const d = new Uint8Array(n * n)
  const v = new Float32Array(n * n)
  let lo = 9, hi = -9
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const t = o[0]!(x / n, y / n) * 0.6 + o[1]!(x / n, y / n) * 0.28 + o[2]!(x / n, y / n) * 0.12
    v[y * n + x] = t; lo = Math.min(lo, t); hi = Math.max(hi, t)
  }
  for (let k = 0; k < v.length; k++) d[k] = Math.round((255 * (v[k]! - lo)) / (hi - lo))
  const t = new DataTexture(d, n, n, RedFormat, UnsignedByteType)
  t.wrapS = t.wrapT = RepeatWrapping
  t.minFilter = t.magFilter = LinearFilter
  t.needsUpdate = true
  return t
}

/** What the shader has to know about each painted strip (paint/names.ts). */
function stripsTexture() { const t = new DataTexture(table(), 32, 4, RGBAFormat, FloatType); t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true; return t }

/** How finely the picture is drawn. `fine` adds the hatching, `lite` leaves out the small surface marks. */
export interface Quality { scale: number; fine: boolean; lite: boolean; soft: boolean; lamps: number }
export const LEVELS: Quality[] = [
  { scale: 0.5, fine: false, lite: true, soft: true, lamps: 5 },
  { scale: 0.7, fine: false, lite: true, soft: true, lamps: 7 },
  { scale: 1, fine: false, lite: false, soft: true, lamps: 10 },
  { scale: 1, fine: true, lite: false, soft: true, lamps: 16 },
  { scale: 1.5, fine: true, lite: false, soft: false, lamps: 16 },
  { scale: 2, fine: true, lite: false, soft: false, lamps: 16 },
]
const wayOf = (q: Quality): Way => (q.fine ? 'fine' : q.lite ? 'lite' : 'plain')

/** the metre of the street that a paper in front of the lens says it lies on. No street is that long */
export const PAPER = 1e6
type U = Record<string, IUniform>

export class Ink {
  gl: WebGLRenderer
  /** all shaders there are, built before anybody plays (warm.ts). warm.way is how things draw right now: it follows the level as soon as the shaders for it are there */
  readonly warm: Warm
  level = 5
  width = 1; height = 1
  pal = paletteTexture()
  noise = noiseTexture()
  glyphs = new Glyphs()
  zones: Vector4[] = Array.from({ length: ZONES }, () => new Vector4(0, -999, 0, -1))
  /** first and last metre of street, how high the light has climbed, how fresh its edge is */
  spans: Vector4[] = Array.from({ length: ZONES }, () => new Vector4(-1e4, 1e4, 1e4, 0))
  lamps: Vector4[] = Array.from({ length: LAMPS }, () => new Vector4(0, -999, 0, 0.01))
  /** which stretch of the street each lamp may light, in metres: everything, or only its own house */
  only: Vector2[] = Array.from({ length: LAMPS }, () => new Vector2(-1e5, 1e5))
  /** the shadows of everything that lives: whoever is near says so before every picture (passers.here) */
  passers: Passers
  shared: U
  private rt!: WebGLRenderTarget
  private rtInk!: WebGLRenderTarget
  private rtShadow!: WebGLRenderTarget
  private quadCam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private quadGeo = new BufferGeometry()
  private inkMat: RawShaderMaterial
  private finalMat: RawShaderMaterial
  private paintInk: RawShaderMaterial
  /** On: the outline of the painted world (paint/ink.ts). Off: the old living pen line. */
  get painted(): boolean { return this.paintedNow }
  set painted(on: boolean) { if (on === this.paintedNow) return; this.paintedNow = on; this.halo.uniforms.uPainted!.value = on ? 1 : 0; this.castInto() }
  /** Asks for the shaders of the first picture. The earlier the better: they're built beside everything that still has to be fetched. */
  early(scene: Object3D, painted: boolean): void {
    if (painted) { for (const o of [{}, { mark: true }, { mark: true, words: true }]) this.forget(this.paintMaterial(o)); for (const paper of [false, true]) writingPaint(this, paper); harborWater(this); this.warm.know(this.paintSea) } // (the words of the first sign are there when it comes down)
    this.warm.know(painted ? this.paintInk : this.inkMat, { follows: true, flat: true }); for (const m of [this.finalMat, this.shadowMat]) this.warm.know(m, { flat: true })
    this.look(scene, painted ? this.sea : null); this.warm.early()
  }
  /** Whatever hangs in there gets its shaders too. but: the one that's about to be taken out again. */
  look(scene: Object3D, but: RawShaderMaterial | null = null): void { const mine = new Set(this.worldMats); this.warm.look(scene, m => mine.has(m), but) }
  private paintedNow = false
  private shadowMat: RawShaderMaterial
  private quad: Mesh
  private quadScene = new Scene()
  private worldMats: RawShaderMaterial[] = []
  private shadowAt = 1e9
  shadowOn = true
  sea: RawShaderMaterial
  paintSea: RawShaderMaterial
  halo: RawShaderMaterial
  moon = new Vector2(-0.5, 0.8)
  calls = 0; tris = 0
  /** asks the card how long it works on a picture (pace.ts) */
  meter: Meter | null = null
  /** somebody is running about: what can wait takes its time (game.ts says so) */
  moving = false

  constructor(canvas: HTMLCanvasElement) {
    this.gl = new WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: navigator.webdriver }) // (kept only for our own scripts that read the picture back: whoever plays gets it without one more copy of the whole screen)
    this.gl.autoClear = false; this.gl.debug.checkShaderErrors = !!import.meta.env.DEV || (navigator.webdriver && !/[?&]full\b/.test(location.search)) // whoever plays doesn't get asked for errors: that stops the page once for every shader
    this.gl.info.autoReset = false
    this.warm = new Warm(this.gl)
    this.castInto()
    this.passers = new Passers(this.gl)

    this.shared = {
      ...this.passers.uniforms,
      uZone: { value: this.zones }, uSpan: { value: this.spans }, uLamp: { value: this.lamps }, uLampS: { value: this.only }, uLampN: { value: 0 }, uLantern: { value: new Vector4(0, -999, 0, 0.01) }, /* the second player's: place and reach, filled in by whoever knows where she is */ uOther: { value: new Vector4(0, -999, 0, 0.01) }, /* and that of whoever lives here and calls us (world/handlamp.ts) */ uHost: { value: new Vector4(0, -999, 0, 0.01) }, /* where the borders of those three have their middle (life/flame-ring.ts) */ uRing: { value: CARRIED.map(() => new Vector3(0, -999, 0)) },
      tPal: { value: this.pal }, tNoise: { value: this.noise }, tGlyph: { value: this.glyphs.tex }, tShadow: { value: this.rtShadow.depthTexture }, tShFar: { value: this.rtShadow.texture },
      uShWin: { value: new Vector4(0, 1 / 80, -14, 1 / 30) }, uShDir: { value: new Vector3(0.8, 1.15, 1) },
      uTime: { value: 0 }, uBoil: { value: 0 }, uFar: { value: 44 }, uHaze: { value: new Vector4(0.365, 0.335, 0.64, 1.7) }, uNear: { value: 1 }, uAfar: { value: 0 }, uSide: { value: 1 }, uRound: { value: 135 }, /* metres from the island's middle to its street, for the wind (src/physics/wind.ts) */
      uWave: { value: new Vector4(0, -999, 0, -1) },
      uNod: { value: new Vector4(0, -999, 0, 0) }, uLean: { value: new Vector3() }, // the great lamp that has just been lit (world/nod.ts)
      // painted things
      tPaint: { value: null }, tFull: { value: null }, tOwn: { value: null }, uOwn: { value: new Float32Array(32).fill(-1) }, tPaints: { value: paintsTexture() }, tStrips: { value: stripsTexture() },
      uMoonDir: { value: new Vector3(-0.45, 0.48, 0.65).normalize() }, uKey: { value: new Vector3() }, uAway: { value: new Vector3(1, 0, 0) }, uFront: { value: new Vector3(0, 0, 1) }, uTown: { value: 0.62 }, uHush: { value: 0 }, uMine: { value: -1 }, uGone: { value: new Vector4(-9, -9, -9, -9) }, uGoneBy: { value: new Vector4() }, uBare: { value: 0 }, /* 1 = the border of our own light is soft, because it travels */ uSoft: { value: 0 }, uBurns: { value: new Vector3(1, 1, 1) }, uFlame: { value: new Vector3(0, -999, 0) }, uBoard: { value: new Vector4(0, 0, 0, -999) }, uBlind: { value: new Vector4(0, 0, 0, -999) }, uPost: { value: new Vector3(0, -999, 0) }, uDusk: { value: 0 }, uShow: { value: 0 }, uDay: { value: 0 }, uTanY: { value: 0.315 }, uResY: { value: 720 },
    }
    this.shadowMat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: SHADOW_VERT, fragmentShader: SHADOW_FRAG, side: DoubleSide, uniforms: { uShWin: this.shared.uShWin!, uShDir: this.shared.uShDir!, tPal: this.shared.tPal! } })
    this.sea = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG, side: DoubleSide,
      uniforms: { tNoise: this.shared.tNoise!, uTime: this.shared.uTime!, uBoil: this.shared.uBoil!, uMoonDir: { value: new Vector2(0, -1) }, uShore: { value: sea.shore }, uFwd: { value: new Vector2(0, -1) },
        uGlint: { value: Array.from({ length: ROADS }, () => new Vector4()) }, uGlintC: { value: Array.from({ length: ROADS }, () => new Vector4(1, 0.7, 0.4, 30)) } },
    })
    this.paintSea = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: PAINT_SEA_VERT, fragmentShader: PAINT_SEA_FRAG, side: DoubleSide, uniforms: { ...this.sea.uniforms, uWaves: { value: sea.waves }, uRun: { value: sea.run }, uArc: { value: sea.arc }, uFrom: { value: 0 }, ...Object.fromEntries(['uAfloat', 'uAfloatB'].map(n => [n, { value: Array.from({ length: FLOATS }, () => new Vector4()) }])), uAfloatC: { value: Array.from({ length: FLOATS }, () => new Vector3()) } } }) // the moon and the sky's inks come with the inking pass, further down
    this.halo = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: HALO_VERT, fragmentShader: HALO_FRAG, side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
      uniforms: { uZone: this.shared.uZone!, uSpan: this.shared.uSpan!, uWave: this.shared.uWave!, uSide: this.shared.uSide!, uTime: this.shared.uTime!, tNoise: this.shared.tNoise!, uBoil: this.shared.uBoil!, uFront: this.shared.uFront!, uPainted: { value: 0 } },
    })

    this.quadGeo.setAttribute('position', new BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
    this.inkMat = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: QUAD_VERT, fragmentShader: INK_FRAG, depthTest: false, depthWrite: false, blending: NoBlending, defines: { FINE: 1 },
      uniforms: {
        tCol: { value: null }, tGeo: { value: null }, tDepth: { value: null }, tNoise: this.shared.tNoise!, uRes: { value: new Vector2() }, uTan: { value: new Vector2() },
        uClip: { value: new Vector2() }, uMoon: { value: this.moon }, uSky: { value: new Vector2() }, uCode: { value: new Vector4(0, 0.28, 0.52, 0) }, uPx: { value: 1 }, uSeed: { value: 0 }, uTime: this.shared.uTime!,
        tNight: { value: null }, uMoonAt: { value: new Vector4(0, 12, 5.3, 0) }, uBelt: { value: new Vector4() }, uLine: { value: 1 }, uSeaMode: { value: 0 }, uBasis: { value: new Matrix3() }, uSkyInk: { value: ['#7a6baa', '#4a4790', '#2d3173', '#1a1f56'].map(h => new Color(h).convertLinearToSRGB()) },
      },
    })
    this.paintInk = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: QUAD_VERT, fragmentShader: PAINT_INK_FRAG, depthTest: false, depthWrite: false, blending: NoBlending, defines: { FINE: 1 },
      uniforms: { ...this.inkMat.uniforms, uWide: { value: 0.045 }, uPen: { value: 1 }, uFocus: { value: 21 }, uEye: { value: new Vector3() }, uInks: { value: [new Vector3(), new Vector3(), new Vector3(0.26, 0.27, 0.56)] }, /* the paper that's held in front of the picture: its middle on the screen and half its size, from 0 to 1 */ uHeld: { value: new Vector4(-9, 0, 0, 0) }, /* one even colour instead of the sky (its last number: on) */ uPlain: { value: new Vector4(0, 0, 0, 0) } },
    })
    this.paintSea.uniforms.uMoonAt = this.inkMat.uniforms.uMoonAt!; this.paintSea.uniforms.uSkyInk = this.inkMat.uniforms.uSkyInk!
    this.finalMat = new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: QUAD_VERT, fragmentShader: FINAL_FRAG, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: { tMap: { value: null }, uPix: { value: new Vector2() }, uSoft: { value: 0 } } })
    this.quad = new Mesh(this.quadGeo, this.inkMat)
    this.quad.frustumCulled = false
    this.quadScene.add(this.quad)
  }

  /** The picture the shadows are cast into. Strong computers get one twice as fine (2 centimetres a dot), because up close their shadows are sharp behind a thing. */
  private castInto() {
    const k = this.warm.way === 'fine' && this.painted ? 2 : 1, w = 2048 * k, h = 768 * k; if (this.rtShadow?.width === w) return
    this.rtShadow?.dispose(); this.rtShadow = castPicture(this.gl, w, h)
    if (this.shared) { this.shared.tShadow!.value = this.rtShadow.depthTexture; this.shared.tShFar!.value = this.rtShadow.texture; this.freshShadows() }
  }
  /** One material for the town, one like it for each thing that moves on its own. */
  worldMaterial(dyn = false, bones?: DataTexture): RawShaderMaterial {
    const m = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: WORLD_VERT, fragmentShader: WORLD_FRAG, side: DoubleSide, defines: { ...(dyn ? { DYN: 1 } : {}), ...(bones ? { BONES: 1 } : {}) },
      uniforms: { ...this.shared, uDynZone: { value: 0 }, uDynPos: { value: new Vector3() }, ...(bones ? { tBone: { value: bones } } : {}) },
    })
    return this.follow(m)
  }

  /** The painted ones: paint from the shared strips, times our light. mark: the see-through things laid on top. words: the letters of a shop's name. full: only the bench, to compare with sheets in full colour. */
  paintMaterial(o: { mark?: boolean; words?: boolean; full?: boolean } = {}): RawShaderMaterial {
    const m = new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: PAINT_VERT, fragmentShader: PAINT_FRAG, side: FrontSide, defines: { ...(o.mark ? { MARK: 1 } : {}), ...(o.words ? { WORDS: 1 } : {}), ...(o.full ? { FULL: 1 } : {}) }, uniforms: this.shared,
      ...(o.mark ? { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: OneFactor, blendDstAlpha: OneMinusSrcAlphaFactor } : {}),
    })
    return this.follow(m)
  }
  /** Any material that draws the painted world (a body, paint/body.ts): from now on it knows how finely this computer draws, and its shaders are built ahead. */
  follow(m: RawShaderMaterial): RawShaderMaterial { dress(m, this.warm.way); this.worldMats.push(m); this.warm.know(m, { follows: true }); return m }
  forget(m: RawShaderMaterial): void { const i = this.worldMats.indexOf(m); if (i >= 0) this.worldMats.splice(i, 1) }
  setPaint(t: Texture, full?: Texture) { this.shared.tPaint!.value = t; if (full) this.shared.tFull!.value = full }
  /** the buildings' own sheets, and for every building where its sheet lies right now (-1: not here) */
  setOwn(o: OwnSheets) { this.shared.tOwn!.value = o.texture; this.shared.uOwn!.value = o.place }
  /** A lamp's reach breathes: every three seconds or so it changes by a hand's breadth, slowly, and never two lamps at once. key: any number of its own. */
  static breath(key: number, time: number): number {
    const own = (key * 0.6180339) % 1, t = time / (2.6 + 1.2 * own) + own * 7, n = Math.floor(t), f = Math.min(1, (t - n) * 3.2), h = (k: number) => { const x = Math.sin(k * 127.1 + own * 311.7) * 43758.5453; return x - Math.floor(x) - 0.5 }
    return 1 + 0.055 * (h(n - 1) + (h(n) - h(n - 1)) * f * f * (3 - 2 * f))
  }
  /** The light we carry (0), the other lamplighter's (1), or that of whoever lives here (2): where it burns, how far it reaches, and the middle of its border. That border is brushed after a noise that stands still in the world, so it moves along with us and never jumps from one picture to the next. */
  carry(at: Vector3, reach: number, middle: Vector3, who: 0 | 1 | 2 = 0) { (this.shared[CARRIED[who]]!.value as Vector4).set(at.x, at.y, at.z, reach); (this.shared.uRing!.value as Vector3[])[who]!.copy(middle) }

  /** Which way the street runs where we are (level, a unit long). The town's one light comes from the upper left of it, a little flatter for the painted world: its shadows are short and calm. */
  face(tx: number, tz: number) {
    const u = this.shared, d = u.uShDir!.value as Vector3, x = this.painted ? 0.42 : 0.8, y = this.painted ? 0.8 : 1.15; if (d.x !== x || d.y !== y) { d.x = x; d.y = y; this.freshShadows() }
    ;(u.uAway!.value as Vector3).set(tx, 0, tz); (u.uFront!.value as Vector3).set(-tz, 0, tx); (u.uKey!.value as Vector3).set(-x * tx - tz, y, -x * tz + tx).normalize()
  }
  private dpr = 1
  private part = 1
  private least = 0
  /** Never coarser than this, however weak the computer is: for a picture that has something to read in it. 0 again when it's gone. */
  /** how many of its dots it draws for one dot of the page */
  get fine(): number { return this.dpr * Math.max(LEVELS[this.level]!.scale * this.part, this.least) }
  sharpen(least: number) { const s = LEVELS[this.level]!.scale * this.part, now = Math.max(s, this.least) !== Math.max(s, least); this.least = least; if (now) this.build() }
  resize(w: number, h: number, dpr = 1) {
    this.width = w; this.height = h; this.dpr = dpr
    this.build()
  }
  /** part: how many of this level's dots along one side, if it's a little too much for this computer (pace.ts) */
  setLevel(n: number, part = 1) {
    n = Math.max(0, Math.min(LEVELS.length - 1, n))
    if (n === this.level && part === this.part && this.rt) return
    this.level = n; this.part = part; this.redress(); this.build()
  }
  /** Draws the way this level asks for. If the shaders for it aren't there yet it goes on as before, only with fewer or more dots, and render() asks again. */
  private redress(): void {
    const way = wayOf(LEVELS[this.level]!); if (way === this.warm.way || !this.warm.ready(way)) return
    this.warm.way = way; for (const m of [...this.worldMats, this.inkMat, this.paintInk]) { dress(m, way); m.needsUpdate = true }
    this.castInto()
  }
  private build() {
    this.rt?.dispose(); this.rtInk?.dispose()
    const q = LEVELS[this.level]!, d = this.dpr, scale = Math.max(q.scale * this.part, this.least)
    // below full size the canvas itself gets smaller and the browser stretches it, which costs nothing
    this.gl.setPixelRatio(d * Math.min(1, scale))
    this.gl.setSize(this.width, this.height, false)
    const w = Math.max(2, Math.round(this.width * d * scale)), h = Math.max(2, Math.round(this.height * d * scale))
    this.rt = new WebGLRenderTarget(w, h, { count: 2, minFilter: NearestFilter, magFilter: NearestFilter, format: RGBAFormat, type: UnsignedByteType })
    this.rt.textures[0]!.minFilter = this.rt.textures[0]!.magFilter = LinearFilter
    const dt = new DepthTexture(w, h, UnsignedIntType)
    dt.minFilter = dt.magFilter = NearestFilter
    this.rt.depthTexture = dt
    this.rtInk = new WebGLRenderTarget(w, h, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })
    const u = this.inkMat.uniforms
    u.tCol!.value = this.rt.textures[0]; u.tGeo!.value = this.rt.textures[1]; u.tDepth!.value = dt
    u.uRes!.value.set(w, h); u.uPx!.value = h / 847; this.shared.uResY!.value = h
    this.finalMat.uniforms.tMap!.value = this.rtInk.texture
    this.finalMat.uniforms.uPix!.value.set(1 / w, 1 / h)
    this.finalMat.uniforms.uSoft!.value = q.soft ? 1 : 0
  }

  get ink() { return this.inkMat.uniforms }
  /** the painted outline: uWide its width in metres when a whole house fills the picture (close up the brush gets a little finer, see render), uFocus how far away the street is */
  get brush() { return this.paintInk.uniforms }

  /** The town's shadows are cast once in the street's own flat space, and again only after a walk. */
  private shadows(scene: Object3D, s: number) {
    const u = this.shared.uShDir!.value as Vector3
    u.z = this.shadowOn ? 1 : 0
    if (!this.shadowOn && this.shadowAt < 1e8) return // once at least, so the texture exists
    const snap = Math.round(s / 8) * 8
    if (snap === this.shadowAt) return
    this.shadowAt = snap
    ;(this.shared.uShWin!.value as Vector4).set(snap - 40, 1 / 80, -14, 1 / 30)
    this.gl.setRenderTarget(this.rtShadow)
    this.gl.setClearColor(0xffffff, 1) // nothing there: as far away as can be
    this.gl.clear(true, true, false)
    const keep = scene.visible
    scene.visible = true
    const was: [Object3D, boolean][] = []
    scene.traverse((o) => { if ((o as Mesh).isMesh) { was.push([o, o.visible]); o.visible = o.userData.s !== undefined && Math.abs(o.userData.s - snap) < 54 } })
    const cull: Object3D[] = []
    scene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; cull.push(o) } })
    const sc = this.shadowScene
    sc.overrideMaterial = this.shadowMat
    const parent = scene.parent
    sc.add(scene)
    this.gl.render(sc, this.quadCam)
    parent?.add(scene)
    for (const [o, v] of was) o.visible = v
    for (const o of cull) o.frustumCulled = true
    scene.visible = keep
  }
  /** The ten things nearest to us that lie in the water, for the shader. */
  private swim(camera: PerspectiveCamera) {
    const eye = camera.position, u = this.paintSea.uniforms; u.uFrom!.value = this.level < 2 ? 3 : 0; const A = u.uAfloat!.value as Vector4[], B = u.uAfloatB!.value as Vector4[], C = u.uAfloatC!.value as Vector3[]
    const near = [...sea.floats].map(f => ({ f, d: (f.x - eye.x) ** 2 + (f.z - eye.z) ** 2 })).sort((a, b) => a.d - b.d)
    for (let i = 0; i < FLOATS; i++) { const f = near[i]?.f; if (!f) { B[i]!.x = 0; continue } A[i]!.set(f.x, f.z, Math.cos(f.yaw) * f.long, -Math.sin(f.yaw) * f.long); B[i]!.set(f.wide, f.high, f.stir, f.open ? 1 : 0); C[i]!.set(...f.color) }
  }
  private shadowScene = new Scene()
  freshShadows() { this.shadowAt = 1e9 }

  /** Called when everybody stands where this picture shows them, right before it's drawn: whatever hangs on somebody's mouth is laid now (world/scrap.ts). */
  readonly before = new Set<(dt: number, camera: PerspectiveCamera) => void>()
  private was = 0
  /**
   * One lamp more in this picture: the one that a paper in front of the lens is read by. It shines on the paper and on nothing else (light.ts, lampOn), and nothing else shines on the paper, so
   * everybody's words are equally bright, wherever they are said. When there are as many as this computer can take, it gets the place of the farthest, which has faded out anyway.
   * hue: a lamp like all the others, the blue of the night sky, or a flame that stands right beside the paper.
   */
  lampMore(p: Vector3, r: number, hue: 'lamp' | 'sky' | 'fire' = 'lamp'): void {
    if (!Number.isFinite(p.x + p.y + p.z + r)) return
    const n = this.shared.uLampN!.value as number, most = Math.min(LEVELS[this.level]!.lamps, LAMPS), k = n < most ? n : Math.max(0, most - 1 - this.more); this.more++
    this.lamps[k]!.set(p.x, p.y, p.z, r); this.only[k]!.set(PAPER - 50, hue === 'fire' ? 3 * PAPER : hue === 'sky' ? 2 * PAPER : PAPER + 50); this.shared.uLampN!.value = Math.max(n, k + 1)
  }
  /** nothing that isn't a number gets past this one */
  readonly sane = new Sane()
  /** how many of those there are in this picture already */
  private more = 0

  render(scene: Scene, camera: PerspectiveCamera, town: Object3D, s: number, time: number) {
    const dt = Math.min(0.1, Math.max(0, time - this.was)); this.was = time; this.more = 0; for (const f of this.before) f(dt, camera)
    this.sane.look(this.shared) // (after everybody who hangs up a lamp, and before anybody draws by it)
    this.gl.info.reset(); this.meter?.begin()
    this.shared.uTime!.value = sea.time = time; if (this.painted) this.swim(camera)
    const boil = this.painted ? 0 : Math.floor(time * 2) % 5 // (the old pen line is drawn anew twice a second. A painting stands still: what the pen still draws in it, a neighbour's sign or a wall, had a border of light that jumped between five shapes)
    this.shared.uBoil!.value = boil * 0.137
    if (!(this.shared.uKey!.value as Vector3).lengthSq()) this.face(1, 0) // (whoever draws a street says so before)
    this.shadows(town, s)
    if (this.painted) this.passers.draw(this.lamps, this.only, this.shared.uLampN!.value as number, this.shared.uLantern!.value as Vector4, this.level)

    const u = this.inkMat.uniforms
    const tan = Math.tan((camera.fov * Math.PI) / 360)
    u.uTan!.value.set(tan * camera.aspect, tan); this.shared.uTanY!.value = tan
    this.sane.look(this.shared) // (what was only written in here just now: the clock, the shadows and everybody who throws one)
    u.uClip!.value.set(camera.near, camera.far)
    u.uSeed!.value = boil * 0.213
    ;(u.uBasis!.value as Matrix3).setFromMatrix4(camera.matrixWorld)
    const pen = this.paintInk.uniforms; pen.uEye!.value.setFromMatrixPosition(camera.matrixWorld)
    pen.uPen!.value = Math.min(1.1, Math.sqrt((2 * tan * camera.aspect * (pen.uFocus!.value as number)) / 35.5)) // 35.5 metres across is a house and some air. Four times as close the line is twice as wide, not four times: a painter's brush doesn't grow when he looks closer

    this.gl.setRenderTarget(this.rt)
    this.gl.setClearColor(0x000000, 0)
    this.gl.clear(true, true, false)
    this.warm.hide(); this.gl.render(scene, camera); this.warm.show()

    this.quad.material = this.painted ? this.paintInk : this.inkMat
    this.gl.setRenderTarget(this.rtInk)
    this.gl.render(this.quadScene, this.quadCam)
    this.quad.material = this.finalMat
    this.gl.setRenderTarget(null)
    this.gl.render(this.quadScene, this.quadCam)
    this.meter?.end(); this.calls = this.gl.info.render.calls
    this.tris = this.gl.info.render.triangles
    this.warm.tick(this.moving); this.redress()
  }
}
