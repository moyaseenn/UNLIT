/**
 * A picture that shadows are cast into. A lamp looks at the town and notes for every dot how far away the first thing is that it meets, and the card compares with that by itself
 * (a depth texture with a comparison, sampler2DShadow in the shaders).
 *
 * It lies on the card from the start and says "nothing in the way" everywhere. That matters twice:
 * - A picture nobody has drawn into yet doesn't exist for the card. three.js then hands it a plain empty one, and the card throws away every draw call that wants to compare with it
 *   (GL_INVALID_OPERATION, "Mismatch between texture format and sampler type"). The thing is just missing. All shaders are drawn with once beside the title, before the first shadow falls (warm.ts),
 *   so on a Windows laptop, where such a first draw is what finishes the shader, the picture would have stopped for them later, in the middle of the game.
 * - A new one is full of zeros, and zero means that something stands right in front of the lamp. Everything would be black until the shadows are there.
 */
import { Color, DepthTexture, LessEqualCompare, LinearFilter, NearestFilter, UnsignedShortType, WebGLRenderTarget, type WebGLRenderer } from 'three'

const WAS = new Color()
export function castPicture(gl: WebGLRenderer, w: number, h: number): WebGLRenderTarget & { depthTexture: DepthTexture } {
  const rt = new WebGLRenderTarget(w, h, { minFilter: NearestFilter, magFilter: NearestFilter }), d = new DepthTexture(w, h, UnsignedShortType)
  d.compareFunction = LessEqualCompare; d.minFilter = d.magFilter = LinearFilter; rt.depthTexture = d
  const was = gl.getRenderTarget(), alpha = gl.getClearAlpha(); gl.getClearColor(WAS)
  gl.setRenderTarget(rt); gl.setClearColor(0xffffff, 1); gl.clear(true, true, false); gl.setClearColor(WAS, alpha); gl.setRenderTarget(was)
  return rt as WebGLRenderTarget & { depthTexture: DepthTexture }
}
