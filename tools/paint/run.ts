// Paints the shared sheets:  node tools/paint/run.ts [names…]      into .cache/paint (planes and a look at them) 
import { mkdirSync, writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { Paper, clamp } from './recipes.ts'
import { H, K, W, strips } from './strips.ts'

/** one layer: masks (tone, line, wear, cool; a mark: cover, line, tone, wear) and the full colour (with how much it covers). A field may be longer and higher than a layer, then it is painted big and pressed flat. */
export function layer(n: number): { m: Uint8Array; c: Uint8Array } {
  const s = strips[n]!, h = H / s.rows, m = new Uint8Array(W * H * 4), c = new Uint8Array(W * H * 4), field = s.kind === 'field', k = field && s.long ? W / s.long : K, tall = field ? Math.round((s.high ?? H / K) * k) : h, press = field ? tall / h : 1
  for (let row = 0; row < s.rows; row++) {
    const p = new Paper(W, tall, k, s.name + row, s.name !== 'marks', field); s.paint(p, row, s.name + row)
    for (let y = 0; y < h; y++) for (let x = 0; x < W; x++) {
      const v = [0, 0, 0, 0], f = [0, 0, 0, 0]; for (let z = 0; z < press; z++) { const i = (Math.floor(y * press) + z) * W + x; for (let q = 0; q < 4; q++) v[q]! += p.m[i * 4 + q]! / press; for (let q = 0; q < 3; q++) f[q]! += p.c[i * 3 + q]! / press; f[3]! += p.a[i]! / press }
      const o = ((row * h + y) * W + x) * 4, g = s.kind === 'mark' ? [f[3]!, v[1]! * f[3]!, v[0]!, v[2]!] : v; for (let q = 0; q < 4; q++) { m[o + q] = clamp(g[q]!) * 255 + 0.5; c[o + q] = clamp(f[q]!) * 255 + 0.5 }
    }
  }
  return { m, c }
}
if (!isMainThread) { parentPort!.on('message', (n: number) => { const { m, c } = layer(n); parentPort!.postMessage({ n, m, c }, [m.buffer as ArrayBuffer, c.buffer as ArrayBuffer]) }) }
else {
  const out = new URL('../../.cache/paint/', import.meta.url).pathname, only = process.argv.slice(2), list = strips.map((_, i) => i).filter(i => !only.length || only.includes(strips[i]!.name)); mkdirSync(out, { recursive: true })
  const t0 = performance.now(); let next = 0, left = list.length
  for (let k = 0; k < Math.min(availableParallelism() - 2, list.length); k++) {
    const w = new Worker(new URL(import.meta.url), { workerData }), go = () => { if (next < list.length) w.postMessage(list[next++]); else w.terminate() }
    w.on('message', ({ n, m, c }: { n: number; m: Uint8Array; c: Uint8Array }) => { const name = strips[n]!.name; writeFileSync(`${out}${name}.mask`, m); writeFileSync(`${out}${name}.rgba`, c); go(); if (!--left) console.log(`${list.length} layers in ${((performance.now() - t0) / 1000).toFixed(1)} s`) }); w.on('error', e => { console.error(strips[next]?.name, e); process.exit(1) }); go()
  }
}
