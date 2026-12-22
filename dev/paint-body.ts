// Bodies on the bench: ?what=tower&body=man,gull. The man is people C's mannequin (nobody from the game), he only shows that skin, bones, strips, light and ink work together.
//   bx=where he stands, bz, turn=degrees, walk (he goes up and down the street), step=a moment of his walk, lamp=0 (no lantern), dial=, two (a second one behind him), dress=colours
import { BufferAttribute, BufferGeometry, Group, Matrix4, Vector3, type PerspectiveCamera } from 'three'
import type { Ink } from '../src/render/ink'
import { Body, footOf } from '../src/render/paint/body'
import { paint } from '../src/render/paint/colours'
import { PAINT, PLAIN, type PaintName } from '../src/render/paint/names'

const THEIRS = '/@fs/Users/yaseenmo/Developer/unlit-try/people-c/dev/'
interface Theirs { skin: { pos: number[]; nor: number[]; plain: number[]; open: number[]; part: number[]; round: number[]; mass: number[]; bone: number[]; weight: number[]; tri: number[]; bones: { at: [number, number, number] }[]; parts: { kind: string; clear?: number; fold?: number }[] }; height: number; pose(t: number, out: Matrix4[]): void }
const WAY: Record<string, number> = { ball: 1, limb: 3, trunk: 0, skirt: 4, coat: 4, hat: 1, small: 2 }
/** the mannequin's numbers in the words of body.ts */
function made(b: Theirs, dress: [string, PaintName | 'plain'][]): BufferGeometry {
  const s = b.skin, n = s.pos.length / 3, g = new BufferGeometry(), put = (k: string, a: ArrayLike<number> & ArrayBufferView, size: number) => g.setAttribute(k, new BufferAttribute(a as Float32Array, size))
  const paper = new Float32Array(n * 2), hang = new Float32Array(n * 4), way = new Float32Array(n), coat = new Float32Array(n * 2)
  // trunk, head, coat, hat, then for each side: upper arm, forearm, hand, thigh, shin, foot (and the brim comes last). What grows out of its neighbour gets a half
  const thing = (p: number) => p === 0 ? 0 : p === 1 ? 0.5 : p === 2 ? 1 : p === 3 || p === s.parts.length - 1 ? 2 : [3.5, 3.5, 3.5, 4.5, 4.5, 4.5, 5.5, 5.5, 5.5, 6.5, 6.5, 6.5][p - 4]!
  for (let i = 0; i < n; i++) {
    const p = s.part[i * 4]!, R = s.mass[i * 4]!, c = dress[s.mass[i * 4 + 3]!] ?? dress[2]!
    paper.set([s.part[i * 4 + 1]!, Math.atan2(s.round[i * 2]!, s.round[i * 2 + 1]!) * R], i * 2); hang.set([0, thing(p), Math.round(1 + 2.4 * Math.max(0, s.mass[i * 4 + 1]! - 0.5)), R], i * 4); coat.set([paint(c[0]), c[1] === 'plain' ? PLAIN : PAINT[c[1]]], i * 2)
    way[i] = s.parts[p]!.clear === 1 ? 9 : WAY[s.parts[p]!.kind] ?? 2
  }
  put('position', new Float32Array(s.pos), 3); put('normal', new Float32Array(s.nor), 3); put('aPlain', new Float32Array(s.plain), 3); put('aOpen', new Float32Array(s.open), 4); put('aPaper', paper, 2); put('aHang', hang, 4); put('aInk', way, 1); put('aPaint', coat, 2)
  g.setAttribute('aBones', new BufferAttribute(new Uint8Array(s.bone), 4)); g.setAttribute('aHold', new BufferAttribute(new Uint8Array(s.weight.map(w => Math.round(w * 255))), 4, true)); g.setIndex(s.tri); return g
}
export async function bodies(ink: Ink, q: URLSearchParams) {
  const group = new Group(), who = (q.get('body') || 'man').split(','), num = (k: string, d: number) => (q.has(k) ? Number(q.get(k)) : d), moves: ((t: number, c: PerspectiveCamera) => void)[] = [], tris: Record<string, number> = {}, lamp = new Vector3(0, -999, 0)
  if (who.includes('man')) {
    const { mannequin } = await import(/* @vite-ignore */ THEIRS + 'ink-shapes.ts') as { mannequin: (cell?: number, coarse?: number) => Theirs }, b = mannequin(num('cell', 0.03), num('coarse', 0.6)), n = b.skin.bones.length
    const dress: [string, PaintName | 'plain'][][] = [[['#b8472f', 'cloth'], ['#b8472f', 'cloth'], ['#c98d62', 'plain'], ['#c98d62', 'plain'], ['mustard', 'cloth'], ['#4a3b52', 'leather']], [['#2f6f74', 'cloth'], ['#2f6f74', 'cloth'], ['#8a5638', 'plain'], ['#8a5638', 'plain'], ['bone', 'cloth'], ['#7a3b2a', 'leather']]]
    for (let k = 0; k < (q.has('two') ? 2 : 1); k++) {
      const body = new Body(ink, made(b, dress[k]!), { bones: n, soft: true, joints: b.skin.bones.map(x => x.at), number: 200 + k * 8, dial: num('dial', 0.2) }), foot = footOf(ink), bones = Array.from({ length: n }, () => new Matrix4()), place = new Matrix4(), out = bones.map(() => new Matrix4()), mid = new Vector3(); tris.man = b.skin.tri.length / 3
      body.foot = foot; group.add(body.mesh, foot)
      moves.push((t, c) => {
        const walk = q.has('walk') && k === 0, pace = num('pace', 1.9), way = 15, u = walk ? (t * pace / way) % 2 : 0, x = walk ? -7.5 + (u < 1 ? u : 2 - u) * way : num('bx', 0) + k * num('gap', 0.45), z = num('bz', 2.2) - k * 0.55, y = num('by', 0.0), turn = walk ? (u < 1 ? 1 : -1) * 1.25 : (num('turn', 40) + k * 40) * Math.PI / 180
        b.pose(walk ? t * pace / 1.9 : q.has('step') ? num('step', 0) + k * 0.4 : 0.35 + k * 0.5, bones); place.makeRotationY(turn).setPosition(x, y, z); bones.forEach((m, i) => out[i]!.multiplyMatrices(place, m)); body.pose(out)
        if (k === 0 && num('lamp', 1)) { lamp.set(0.33, 0.885, 0.045).applyMatrix4(out[9]!); lamp.y -= 0.22; ink.carry(lamp.x, lamp.y, lamp.z, 4.1) }
        body.light({ at: mid.set(x, y + 1.05, z), time: t, zone: 1, camera: c, s: x, z, ground: y }); foot.position.set(x, y + 0.02, z); foot.scale.set(0.46, 1, 0.3)
      })
    }
  }
  if (who.includes('gull')) {
    const at = THEIRS + 'animals/', [shape, sheet, pose, kit, theirs] = await Promise.all(['gull-shape.ts', 'gull-paint.ts', 'gull-pose.ts', 'body.ts', 'ink.ts'].map(f => import(/* @vite-ignore */ at + f)))
    const flesh = shape.gullShape(sheet.gullPaper), paper = sheet.gullSheet(), body = new Body(ink, flesh.geometry(), { bones: shape.BONES, number: 248, sheet: paper.texture, again: paper.again, black: theirs.BLACK, frontal: q.has('frontal') }), home = kit.chain(kit.shift([-3.14, 13.944, 0.351]), kit.turn('y', -2.4)), bar = { top: (along: number) => 0.2 * along, round: 0.234 }; tris.gull = flesh.tris; group.add(body.mesh); const mid = new Vector3(-3.0, 14.7, 0.4)
    moves.push((t, c) => { body.pose(pose.bonesOf(pose.REST, bar).map((m: number[]) => kit.chain(home, m))); body.light({ at: mid, time: t, zone: 1, camera: c }) })
  }
  const way = 15, pace = num('pace', 1.9), x = (t: number) => { const u = (t * pace / way) % 2; return -7.5 + (u < 1 ? u : 2 - u) * way }
  return { group, tris, lamp, /** where the camera looks, if it goes with him */ x: q.has('walk') ? x : undefined, move(t: number, c: PerspectiveCamera) { for (const m of moves) m(t, c) } }
}
