/**
 * Reads a finished front triangle by triangle and says where it breaks the
 * promises in lot.ts: something in front of an answer, a ledge that isn't where
 * the feet will be, things standing in the way.
 */
import type { Front } from '../../src/world/front'
import { Kit, Notes } from '../../src/world/kit'
import { BEACON, CLEAR, HIGH, LOW, PERCH, PLUG, ROOF } from '../../src/world/lot'
import { Pen, Sink } from '../../src/world/pen'
import { FACADE, type Lot } from '../../src/world/strip'

export interface Report { tris: number; ms: number; lamps: number; moves: number; wrong: string[]; warn: string[] }
const f1 = (n: number): string => n.toFixed(1), f2 = (n: number): string => n.toFixed(2)

export function check(front: Front, name: string, l: Lot): Report {
  const sink = new Sink(), notes = new Notes(), p = new Pen(sink), k = new Kit(p, notes, 7), t0 = performance.now()
  p.at(l.s, FACADE, l.y); front.draw(k, name)
  const ms = performance.now() - t0, wrong: string[] = [], warn: string[] = []
  // back into the building's own metres
  const n = sink.count, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n)
  for (let i = 0; i < n; i++) { const dx = sink.p[i * 3]! - l.x, dz = sink.p[i * 3 + 2]! - l.z; X[i] = dx * l.tx + dz * l.tz; Y[i] = sink.p[i * 3 + 1]! - l.y; Z[i] = FACADE - (dx * l.tz - dz * l.tx) }
  if (sink.p.some(v => !Number.isFinite(v))) wrong.push('some points are not numbers (NaN)')

  const STEP = 0.07
  const each = (see: (x: number, y: number, z: number, up: boolean) => void): void => {
    for (let q = 0; q < sink.i.length; q += 3) {
      const a = sink.i[q]!, b = sink.i[q + 1]!, c = sink.i[q + 2]!
      const ux = X[b]! - X[a]!, uy = Y[b]! - Y[a]!, uz = Z[b]! - Z[a]!, vx = X[c]! - X[a]!, vy = Y[c]! - Y[a]!, vz = Z[c]! - Z[a]!
      const m = Math.max(1, Math.min(160, Math.ceil(Math.max(Math.hypot(ux, uy, uz), Math.hypot(vx, vy, vz)) / STEP)))
      const ny = Math.abs(uz * vx - ux * vz), len = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx), up = ny > len * 0.7
      for (let i = 0; i <= m; i++) for (let j = 0; i + j <= m; j++) see(X[a]! + (ux * i + vx * j) / m, Y[a]! + (uy * i + vy * j) / m, Z[a]! + (uz * i + vz * j) / m, up)
    }
  }
  type Worst = { n: number; at: [number, number, number] | null; far: number }
  const none = (): Worst => ({ n: 0, at: null, far: -1 })
  const inAnswer = CLEAR.map(none), inWay = [LOW, HIGH, ROOF, PERCH].map(none), street = none(), plug = PLUG.slice(0, 3).map(none), wide = none(), high = none(), front_ = none()
  const spans = [LOW, HIGH, ROOF, PERCH], zs = [0.3, 0.7, 1.1]
  const tops = spans.map(s => { const c = Math.round((s.x1 - s.x0 - 0.2) / 0.2) + 1; return { c, y: Array.from({ length: c * zs.length }, () => -99) } })
  const hit = (w: Worst, far: number, x: number, y: number, z: number): void => { w.n++; if (far > w.far) { w.far = far; w.at = [x, y, z] } }
  each((x, y, z, up) => {
    CLEAR.forEach((c, i) => { if (x > c.x0 + 0.12 && x < c.x1 - 0.12 && y > c.y0 && y < c.y1 - 0.36 && z > c.z) hit(inAnswer[i]!, z, x, y, z) })
    spans.forEach((s, i) => {
      if (x > s.x0 + 0.05 && x < s.x1 - 0.05 && z > 0.42 && z < 1.28 && y > s.y + 0.21 && y < s.y + 1.7) hit(inWay[i]!, y - s.y, x, y, z)
      if (up && y > s.y - 0.4 && y < s.y + 0.16) zs.forEach((zz, j) => { if (Math.abs(z - zz) < 0.07) { const c = Math.round((x - s.x0 - 0.1) / 0.2); if (c >= 0 && c < tops[i]!.c && Math.abs(x - (s.x0 + 0.1 + c * 0.2)) < 0.07) { const q = c * zs.length + j; if (y > tops[i]!.y[q]!) tops[i]!.y[q] = y } } })
    })
    for (let i = 0; i < 3; i++) { const q = PLUG[i]!; if (Math.abs(x - q.x) < 0.22 && z > (i ? 0.62 : 0.2) && z < 1.3 && y > q.y + 0.2 && y < q.y + 1.5) hit(plug[i]!, z, x, y, z) }
    if (Math.abs(x) < 5.3 && z > 1.25 && z < 4.4 && y > 0.16 && y < 2.2) hit(street, z, x, y, z)
    if (Math.abs(x) > (y < 9 ? 5.75 : 6.6)) hit(wide, Math.abs(x), x, y, z)
    if (y > 19.2) hit(high, y, x, y, z)
    if (z > 2.2 && y >= 2.2) hit(front_, z, x, y, z)
  })
  const names = ['the first answer', 'the second answer', 'the third answer', "the beacon's answer"], ledges = ['LOW terrace', 'HIGH terrace', 'ROOF', 'PERCH']
  const say = (w: Worst): string => `${w.n} samples, worst at x ${f1(w.at![0])} y ${f1(w.at![1])} z ${f2(w.at![2])}`
  inAnswer.forEach((w, i) => { if (w.n) wrong.push(`something stands in front of ${names[i]} (z > 0.7): ${say(w)}`) })
  inWay.forEach((w, i) => { if (w.n) wrong.push(`something stands where people walk on the ${ledges[i]} (keep z 0.42 to 1.28 free up to 1.7 m): ${say(w)}`) })
  plug.forEach((w, i) => { if (w.n) wrong.push(`something stands where the lamp is plugged in (x ${PLUG[i]!.x} on ${['the street', 'the LOW terrace', 'the HIGH terrace'][i]}): ${say(w)}`) })
  if (street.n) wrong.push(`something stands in the street (keep z 1.25 to 4.4 free up to 2.2 m): ${say(street)}`)
  if (wide.n) wrong.push(`too wide, it touches the next house: ${say(wide)}`)
  if (high.n) warn.push(`very tall: ${say(high)}`)
  if (front_.n) wrong.push(`leans out too far over the street (z > 2.2): ${say(front_)}`)
  tops.forEach((t, i) => {
    const s = spans[i]!, off = t.y.map((y, q) => [y, q] as const).filter(([y]) => Math.abs(y - s.y) > 0.035)
    if (off.length > t.y.length * 0.06) { const [y, q] = off[0]!; wrong.push(`the ${ledges[i]} has to be flat at y ${f1(s.y)} from x ${s.x0} to ${s.x1}, z 0.2 to 1.2: ${off.length} of ${t.y.length} points are not, the first at x ${f1(s.x0 + 0.1 + Math.floor(q / zs.length) * 0.2)} z ${zs[q % zs.length]} (${y < -90 ? 'nothing there' : 'top at ' + f2(y)})`) }
  })
  if (!notes.words.some(w => w.text === name)) wrong.push('the name is nowhere on the building (nameplate(k, name) or k.words)')
  if (!notes.lamps.some(q => Math.abs(q.p[1] - l.y - BEACON.y) < 0.9 && Math.hypot(q.p[0] - l.x, q.p[2] - l.z) < 5)) wrong.push('the beacon lamp is missing (lampHouse or mast)')
  if (sink.tris > 16000) wrong.push(`${sink.tris} triangles, the most is 16000`); else if (sink.tris > 13500) warn.push(`${sink.tris} triangles is a lot`)
  if (notes.lamps.length < 5) warn.push(`only ${notes.lamps.length} lamps: a lit building needs 6 to 9, spread over all floors, or big parts stay in shade`)
  if (notes.lamps.length > 14) warn.push(`${notes.lamps.length} lamps are more than the light can use`)
  if (!(front.moves?.length)) warn.push('nothing moves: give it at least one moving part')
  return { tris: sink.tris, ms: Math.round(ms), lamps: notes.lamps.length, moves: front.moves?.length ?? 0, wrong, warn }
}
