import { pieces } from '../tower/tower/src/kit.ts'
import '../tower/tower/src/tower.ts'
const [x0, x1, dx, y0, y1, dy] = process.argv.slice(2).map(Number)
const T: { n: string; p: number[] }[] = []; for (const q of pieces as any) { const P = q.S.p; for (let i = 0; i < P.length; i += 3) { const p = [...P[i], ...P[i + 1], ...P[i + 2]]; if (Math.max(p[0], p[3], p[6]) < x0! - 1 || Math.min(p[0], p[3], p[6]) > x1! + 1) continue; T.push({ n: q.name, p }) } }
const hit = (a: number, b: number) => { let z = -1e9, n = ''; for (const { n: name, p } of T) { const bx = p[3]! - p[0]!, by = p[4]! - p[1]!, cx = p[6]! - p[0]!, cy = p[7]! - p[1]!, det = bx * cy - cx * by; if (Math.abs(det) < 1e-9) continue; const px = a - p[0]!, py = b - p[1]!, s = (px * cy - cx * py) / det, t = (bx * py - px * by) / det; if (s < 0 || t < 0 || s + t > 1) continue; const q = p[2]! + (p[5]! - p[2]!) * s + (p[8]! - p[2]!) * t; if (q > z) { z = q; n = name } } return [z, n] as const }
const short: Record<string, string> = {}; let c = 65
for (let y = y1!; y >= y0! - 1e-9; y -= dy!) { let l = y.toFixed(2) + ' '; for (let x = x0!; x <= x1! + 1e-9; x += dx!) { const [z, n] = hit(x, y); if (z < -1e8) { l += '   .  '; continue } const k = n.replace(/\d+$/, ''); short[k] ??= String.fromCharCode(c++); l += ' ' + short[k] + z.toFixed(1).padStart(4) } console.log(l) }
console.log('       ' + Array.from({ length: Math.round((x1! - x0!) / dx!) + 1 }, (_, i) => (x0! + i * dx!).toFixed(1).padStart(6)).join('')); console.log(short)
