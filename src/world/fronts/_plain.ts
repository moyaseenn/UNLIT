/**
 * A house for a building nobody has drawn yet. It keeps every promise in lot.ts,
 * so the game can be played end to end while the real fronts are being made.
 */
import { body, deck, ledge, mast, nameplate, type LedgeLook } from '../blocks'
import type { Front } from '../front'
import { H, HIGH, LOW } from '../lot'
import { PAT } from '../palette'

const hash = (s: string): number => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }

export const plain = (id: string): Front => ({
  draw(k, name) {
    const n = hash(id), of = <T>(list: readonly T[], at: number): T => list[(n >>> at) % list.length]!
    const wall = of(['cream', 'rose', 'mint', 'coral', 'bone', 'mustard'], 0), wall2 = of(['rose', 'cream', 'coral', 'mint'], 3), wall3 = of(['cream', 'mustard', 'teal', 'rose'], 6), trim = of(['mint', 'coral', 'mustard', 'teal'], 9)
    const look: LedgeLook = { mat: 'bone', edge: trim, under: of(['console', 'strut', 'arch'], 12), round: (n >>> 15) % 2 === 0 }
    body(k, 0, -5.1, 5.1, { mat: wall, round: (n >>> 16) % 3 === 0, band: trim })
    body(k, 1, -5.0, 1.75, { mat: wall2, pat: PAT.brick, band: 'bone', z: -0.1 })
    body(k, 2, -1.7, 2.9, { mat: wall3, band: trim, z: -0.2 })
    k.door(3.45, 0.02, 1.15, 2.1, { frame: 'bone', leaf: trim, kind: of(['round', 'point', 'flat'], 18), fan: true })
    nameplate(k, name, { frame: trim, y: 2.62, z: 0.14 })
    k.window(-4.15, H + 1.0, 0.8, 1.5, { z: -0.1, kind: 'round', frame: 'bone', bars: 'grid', shutters: trim })
    k.window(-0.95, 2 * H + 1.1, 0.7, 1.3, { z: -0.2, kind: 'round', frame: 'bone', bars: 'cross' })
    ledge(k, LOW, look); ledge(k, HIGH, { ...look, back: -2.4 })
    deck(k, { mat: 'bone', edge: trim, posts: 'iron' })
    mast(k, { pole: of(['lattice', 'timber', 'column', 'twin'], 20), mat: 'mint', mat2: trim, hood: of(['cone', 'dome', 'crown'], 22) })
    k.lamp(2.2, 2.3, 0.7, 4.8, 0); k.lamp(4.7, 2.3, 0.7, 4.4, 0); k.lamp(-2.2, 3.4, 1.4, 4.6, 0); k.lamp(4.2, H + 1.5, 1.6, 4.2, 0); k.lamp(-3.4, 2 * H - 0.6, 1.8, 4.4, 0); k.lamp(0.4, 3 * H - 0.9, 1.7, 4.8, 0)
    k.spill(3.45, 1.1, 3.4, { z: 0.5 })
  },
})
