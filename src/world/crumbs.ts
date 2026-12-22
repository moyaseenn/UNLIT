// What flies up when something meets something: drops from the wet stones under a boot, sparks from a ledge of light, the fine powder of a moth's wing.
// Never more than in real life (docs/research/real/boots-on-wet-stone.md): a walk throws up nothing, a run two or three drops behind the heel, a landing a low ring of them. Each one flies like anything that's thrown and is gone in half a second.
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, GLSL3, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, Vector3, ZeroFactor } from 'three'

const MOST = 96, G = 9.8, CORNERS = [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const
type Colour = [number, number, number]
interface Crumb {
  at: Vector3; v: Vector3; age: number; life: number
  /** half as wide as it is, in metres, and how much longer it is drawn when it flies fast */ r: number; streak: number
  /** how hard the air holds it: 0 a drop, 5 a grain of powder that floats */ air: number
  colour: Colour; /** 0 paint .. 1 only light */ shine: number
}

export class Crumbs {
  readonly mesh: Mesh
  private list: Crumb[] = Array.from({ length: MOST }, () => ({ at: new Vector3(), v: new Vector3(), age: 9, life: 1, r: 0, streak: 0, air: 0, colour: [1, 1, 1], shine: 0 }))
  private place = new Float32Array(MOST * 12); private colour = new Float32Array(MOST * 16); private next = 0; private busy = false

  constructor() {
    const g = new BufferGeometry(), corner = new Float32Array(MOST * 8), i: number[] = []
    for (let n = 0; n < MOST; n++) { corner.set(CORNERS.flat(), n * 8); i.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3) }
    g.setAttribute('position', new BufferAttribute(this.place, 3)); g.setAttribute('aCorner', new BufferAttribute(corner, 2)); g.setAttribute('aColour', new BufferAttribute(this.colour, 4)); g.setIndex(i)
    this.mesh = new Mesh(g, dab()); this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 6; this.mesh.userData.noShadow = true
  }
  private one(at: Vector3, v: Vector3, c: Pick<Crumb, 'life' | 'r' | 'streak' | 'air' | 'colour' | 'shine'>): void {
    const n = this.list[this.next]!; this.next = (this.next + 1) % MOST; n.at.copy(at); n.v.copy(v); n.age = 0; Object.assign(n, c); this.busy = true
  }
  /** Drops from a wet street. along: the way the street runs. way: which way most of them are thrown (1 along it, -1 back, 0 to both sides). high: how high the best one gets, in metres */
  drops(at: Vector3, along: Vector3, n: number, way: number, high: number): void {
    for (let k = 0; k < n; k++) {
      const up = Math.sqrt(2 * G * high * (0.25 + 0.75 * Math.random())), side = way ? way * (0.2 + 0.8 * Math.random()) : (k % 2 ? 1 : -1) * (0.5 + 1.1 * Math.random()), bright = 0.72 + 0.28 * Math.random()
      V.copy(along).multiplyScalar(side); V.y = up; P.copy(at).addScaledVector(along, Math.sign(side) * 0.06 + (Math.random() - 0.5) * 0.08)
      this.one(P, V, { life: (2 * up) / G + 0.04, r: 0.006 + 0.006 * Math.random(), streak: 0.016, air: 0, colour: [bright, bright * 0.95, bright * 0.84], shine: 0.25 })
    }
  }
  /** Sparks from something made of light: they leap, fall and go out */
  sparks(at: Vector3, along: Vector3, n: number, force: number): void {
    for (let k = 0; k < n; k++) {
      V.copy(along).multiplyScalar((k % 2 ? 1 : -1) * (0.35 + Math.random()) * force * 1.7); V.y = 1.4 + Math.random() * 2.2 * force
      this.one(at, V, { life: 0.36 + Math.random() * 0.26, r: 0.011 + Math.random() * 0.008, streak: 0.02, air: 0.8, colour: Math.random() < 0.5 ? [1, 0.86, 0.5] : [1, 0.62, 0.24], shine: 0.9 })
    }
  }
  /** The powder of a moth's wing: a small cloud that hangs in the air and sinks */
  powder(at: Vector3, along: Vector3, n: number, force: number): void {
    for (let k = 0; k < n * 3; k++) {
      V.copy(along).multiplyScalar((Math.random() - 0.5) * 3 * force); V.y = (Math.random() - 0.2) * 2 * force; P.copy(at).addScaledVector(along, (Math.random() - 0.5) * 0.3); P.y += (Math.random() - 0.5) * 0.3
      this.one(P, V, { life: 0.6 + Math.random() * 0.6, r: 0.006 + Math.random() * 0.011, streak: 0, air: 5, colour: [0.93, 0.82, 0.6], shine: 0.35 })
    }
  }
  /** Old dust that comes off something that has been shaken: it is thrown a hand wide and then sinks slowly, the fine grains last. r: how wide the thing is */
  dust(at: Vector3, along: Vector3, r: number, n: number): void {
    for (let k = 0; k < n; k++) {
      const a = Math.random() * Math.PI * 2, fine = Math.random(), pale = 0.8 + 0.2 * Math.random(); V.set(along.x * Math.cos(a) - along.z * Math.sin(a), 0, along.z * Math.cos(a) + along.x * Math.sin(a)) // a ring that lies flat
      P.copy(at).addScaledVector(V, r * (0.7 + 0.5 * Math.random())); P.y += (Math.random() - 0.5) * 0.5; V.multiplyScalar(0.5 + 1.1 * Math.random()); V.y = (Math.random() - 0.3) * 1.2
      this.one(P, V, { life: 0.9 + 1.5 * fine, r: 0.034 - 0.02 * fine, streak: 0, air: 3.6 + 1.2 * fine, colour: [0.9 * pale, 0.76 * pale, 0.55 * pale], shine: 0.2 })
    }
  }
  /** right, up: how the picture lies in the world */
  update(dt: number, right: Vector3, up: Vector3): void {
    if (!this.busy) return; this.busy = false
    this.list.forEach((c, n) => {
      c.age += dt; const u = c.age / c.life, there = u < 1; if (there) this.busy = true
      if (there) { c.v.y -= (G - c.air * 1.8) * dt; c.v.multiplyScalar(Math.max(0, 1 - c.air * dt)); c.at.addScaledVector(c.v, dt) }
      // it lies in the picture along the way it flies: a fast drop is a little stroke, a slow one a dot
      const x = c.v.dot(right), y = c.v.y, fast = Math.hypot(x, y) || 1, r = there ? c.r * Math.min(1, (1 - u) * 4) : 0, half = r + (there ? c.streak * Math.min(1, fast / 2.4) : 0)
      ALONG.copy(right).multiplyScalar(x / fast).addScaledVector(up, y / fast); ACROSS.copy(right).multiplyScalar(-y / fast).addScaledVector(up, x / fast)
      CORNERS.forEach(([a, b], k) => { P.copy(c.at).addScaledVector(ALONG, a * half).addScaledVector(ACROSS, b * r); this.place.set([P.x, P.y, P.z], n * 12 + k * 3); this.colour.set([...c.colour, there ? c.shine : -1], n * 16 + k * 4) })
    })
    this.mesh.visible = this.busy; this.mesh.geometry.getAttribute('position').needsUpdate = true; this.mesh.geometry.getAttribute('aColour').needsUpdate = true
  }
}
const V = new Vector3(), P = new Vector3(), ALONG = new Vector3(), ACROSS = new Vector3()

/** One dab of the brush for each, without an outline: it lies on the finished picture like the glow of a lamp */
const dab = (): RawShaderMaterial => new RawShaderMaterial({
  glslVersion: GLSL3, side: DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneMinusSrcAlphaFactor,
  vertexShader: /* glsl */ `precision highp float; in vec3 position; in vec2 aCorner; in vec4 aColour; uniform mat4 viewMatrix, projectionMatrix; out vec2 vP; out vec4 vC;
void main() { vP = aCorner; vC = aColour; gl_Position = aColour.a < 0. ? vec4(5., 5., 5., 1.) : projectionMatrix * viewMatrix * vec4(position, 1.); }`,
  fragmentShader: /* glsl */ `precision highp float; in vec2 vP; in vec4 vC; layout(location = 0) out vec4 o0; layout(location = 1) out vec4 o1;
void main() { float r = length(vP), a = 1. - smoothstep(1. - max(fwidth(r), .12) * 1.5, 1., r); if (a < .01) discard; o0 = vec4(vC.rgb * a, a * (1. - .7 * vC.a)); o1 = vec4(0.); }`,
})
