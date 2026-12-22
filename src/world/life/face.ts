// What a face does: it blinks, looks somewhere, lifts its brows, speaks and feels something (docs/research/real/face.md).
// Every face is painted once at rest. Beside that lie its brows, its eyes and its mouth again, for everything they can do, and each of the three changes by itself.
// The painter is tools/paint/life/face.ts, Body.pick shows a drawing. -1 is always the face as it was painted at rest.
import { Vector4 } from 'three'
import type { Body } from '../../render/paint/body'
import type { V2 } from './flesh'

/** plain: at rest, without the upper edge of the lashes that reaches into this piece */
export const BROWS = ['plain', 'up', 'down', 'glad', 'worried'] as const
/** left and right are the face's own. tight: squeezed shut, somebody flinches */
export const EYES = ['half', 'shut', 'glad', 'wide', 'work', 'left', 'right', 'tight'] as const
/** a, e, o: open, wide and round while somebody speaks. m: lips together on an m, a b or a p. f: teeth on the lip */
export const MOUTHS = ['m', 'a', 'e', 'o', 'f', 'laugh', 'worried', 'gasp', 'grit', 'sad', 'work'] as const
export type Brow = (typeof BROWS)[number] | 'rest'
export type Eye = (typeof EYES)[number] | 'rest' | 'none'
export type Mouth = (typeof MOUTHS)[number] | 'rest'
export interface Look { brows: Brow; eyes: Eye; mouth: Mouth }
export type Mood = 'calm' | 'glad' | 'merry' | 'pleased' | 'worried' | 'scared' | 'surprised' | 'busy' | 'cross' | 'sad'

// ---- where everything lies on the painted sheet: one room, the whole face on the left, the pieces in rows beside it
/** dots to the metre for our girl's head, and the corner of the picture seen from the middle of the head, in metres */
export const FACE_K = 700, CORNER: V2 = [-0.18, 0.19]
/** left, top, wide, high: a piece as it lies in the whole face, in dots */
type Box = readonly [number, number, number, number]
const PIECES: Record<keyof Look, Box> = { brows: [38, 50, 176, 45], eyes: [48, 95, 156, 62], mouth: [77, 169, 111, 64] }
export interface FaceRoom { /** how big the room is, in dots */ size: V2; /** the whole face, in dots */ whole: V2; pieces: Record<keyof Look, Box>; /** every drawing and its corner. Two dots all round belong to it, so nothing of its neighbour ever shines through */ drawn: { part: keyof Look; name: string; at: V2 }[] }
const rooms = new Map<number, FaceRoom>()
/** The room of a face. fine: 1 = our girl's, seen from close by. .625 is enough for somebody in town */
export function faceRoom(fine = 1): FaceRoom {
  const old = rooms.get(fine); if (old) return old
  const r = (n: number): number => Math.round(n * fine), whole: V2 = [r(252), r(269)], wide = r(1280), pieces = Object.fromEntries(Object.entries(PIECES).map(([k, [x, y, w, h]]) => [k, [r(x), r(y), r(x + w) - r(x), r(y + h) - r(y)]])) as unknown as FaceRoom['pieces'], drawn: FaceRoom['drawn'] = []; let x = whole[0] + 4, y = 0, high = 0
  for (const [part, names] of [['brows', BROWS], ['eyes', EYES], ['mouth', MOUTHS]] as const) for (const name of names) { const [, , w, h] = pieces[part]; if (x + w + 4 > wide) { x = whole[0] + 4; y += high; high = 0 } drawn.push({ part, name, at: [x + 2, y + 2] }); x += w + 4; high = Math.max(high, h + 4) }
  const room = { size: [wide, Math.max(whole[1], y + high)] as V2, whole, pieces, drawn }; rooms.set(fine, room); return room
}
/** Where a face lies: at: the corner of its room, sheet: the whole sheet in dots, fine: as in faceRoom */
export interface FaceOn { at: V2; sheet: V2; fine?: number }
/** The place on the sheet of a point of the face: z to its right and y up, seen from the middle of the head. size: 1 = a head as big as our girl's */
export const facePaper = ({ at, sheet, fine = 1 }: FaceOn, size = 1) => (z: number, y: number): V2 => { const k = (FACE_K * fine) / size; return [(at[0] + (z - CORNER[0] * size) * k) / sheet[0], (at[1] + (CORNER[1] * size - y) * k) / sheet[1]] }
/** For Body's `again`: brows, eyes and mouth, in this order */
export const faceAgain = ({ at, sheet: [W, H], fine }: FaceOn): [Vector4, Vector4[]][] => { const { pieces, drawn } = faceRoom(fine); return (['brows', 'eyes', 'mouth'] as const).map(part => { const [x, y, w, h] = pieces[part]; return [new Vector4((at[0] + x) / W, (at[1] + y) / H, (at[0] + x + w) / W, (at[1] + y + h) / H), drawn.filter(d => d.part === part).map(d => new Vector4((at[0] + d.at[0]) / W, (at[1] + d.at[1]) / H, w / W, h / H))] }) }
/** Puts a look on a body. first: which of its places the brows are */
export function show(body: Body, look: Look, first = 0): void {
  const at = (l: readonly string[], name: string): number => l.indexOf(name), shut = look.eyes === 'shut' || look.eyes === 'half' || look.eyes === 'glad' || look.eyes === 'tight'
  body.pick(first as 0, at(BROWS, look.brows === 'rest' && shut ? 'plain' : look.brows)); body.pick((first + 1) as 1, at(EYES, look.eyes)); body.pick((first + 2) as 2, at(MOUTHS, look.mouth)) // under resting brows a bit of the open eye's lashes shows, a shut eye has none
}

// ---- how it moves
const chance = (n: number, seed: number): number => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x) }
/** Is it blinking? 17 times a minute, 26 when somebody talks, 5 when they work on something small. Shutting is quicker than opening. Now and then two in a row */
function blink(t: number, seed: number, often: number): Eye | null {
  const slot = 2.3, n = Math.floor(t / slot), at = (0.15 + 0.6 * chance(n, seed)) * slot; if (chance(n, seed + 7) > often) return null
  for (const from of chance(n, seed + 3) < 0.15 ? [at, at + 0.32] : [at]) { const x = t - n * slot - from; if (x >= 0 && x < 0.2) return x < 0.04 || x > 0.13 ? 'half' : 'shut' } return null
}
/** The mouth for one letter, and how long it stays, in seconds. Long enough to be seen, at least two pictures of a film */
const LETTER: Record<string, [Mouth, number]> = { a: ['a', 0.13], i: ['e', 0.11], y: ['e', 0.1], e: ['e', 0.11], o: ['o', 0.13], u: ['o', 0.12], w: ['o', 0.09], q: ['o', 0.09], m: ['m', 0.09], b: ['m', 0.085], p: ['m', 0.085], f: ['f', 0.09], v: ['f', 0.09], l: ['a', 0.07], r: ['o', 0.07], h: ['a', 0.05], ' ': ['m', 0.05], ',': ['m', 0.28], '.': ['rest', 0.45], '?': ['rest', 0.45], '!': ['rest', 0.45], ':': ['m', 0.28] }
const spoken = new Map<string, { to: number; mouth: Mouth }[]>()
/** What the lips do `sec` seconds into this sentence, null when it's over: about four and a half syllables a second, as people speak. slow: 1.2 for somebody old */
export function lips(text: string, sec: number, slow = 1): Mouth | null {
  let l = spoken.get(text); if (!l) { l = []; let t = 0; for (const c of text.toLowerCase()) { const [mouth, s] = LETTER[c] ?? (/[a-z]/.test(c) ? ['e', 0.055] : ['rest', 0.02]) as [Mouth, number], last = l[l.length - 1]; t += s; if (last && (last.mouth === mouth || s < 0.06)) last.to = t; else l.push({ to: t, mouth }) } if (spoken.size > 40) spoken.clear(); spoken.set(text, l) }
  return sec < 0 ? null : l.find(x => x.to * slow > sec)?.mouth ?? null
}
const MOODS: Record<Mood, Look> = {
  calm: { brows: 'rest', eyes: 'rest', mouth: 'rest' }, glad: { brows: 'glad', eyes: 'glad', mouth: 'laugh' }, merry: { brows: 'glad', eyes: 'rest', mouth: 'laugh' }, pleased: { brows: 'glad', eyes: 'rest', mouth: 'rest' }, worried: { brows: 'worried', eyes: 'rest', mouth: 'worried' }, scared: { brows: 'worried', eyes: 'wide', mouth: 'gasp' },
  surprised: { brows: 'up', eyes: 'wide', mouth: 'gasp' }, busy: { brows: 'down', eyes: 'work', mouth: 'work' }, cross: { brows: 'down', eyes: 'rest', mouth: 'sad' }, sad: { brows: 'worried', eyes: 'work', mouth: 'sad' },
}
export interface Feels { mood?: Mood; /** the lips right now (lips()), null: nobody speaks */ says?: Mouth | null; /** where the eyes go: -1 to its own left, 1 to its own right */ aside?: number; /** 0..1 it flinches */ flinch?: number; asleep?: boolean; /** so that no two blink together */ seed?: number }
/** The face at this moment. The eyes go first, the mouth speaks whatever the brows feel */
export function faceAt(t: number, o: Feels): Look {
  const mood = o.mood ?? 'calm', m = MOODS[mood], says = o.says ?? null, l: Look = { ...m }; if (o.asleep) return { brows: 'rest', eyes: 'shut', mouth: Math.sin(t * 1.1) > 0.2 ? 'o' : 'm' }; if ((o.flinch ?? 0) > 0.4) return { brows: 'down', eyes: 'tight', mouth: 'grit' }
  if (says) l.mouth = says === 'rest' ? (mood === 'glad' ? 'e' : m.mouth) : says
  const aside = o.aside ?? 0; if (l.eyes === 'rest' && Math.abs(aside) > 0.35) l.eyes = aside < 0 ? 'left' : 'right'
  if (l.eyes !== 'glad') l.eyes = blink(t, o.seed ?? 1, says ? 1 : mood === 'busy' ? 0.2 : 0.65) ?? l.eyes; return l
}
