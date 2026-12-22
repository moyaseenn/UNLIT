// The bench page: what=tower or idea-a, idea-b, idea-c. shot.mjs asks for pictures through window.take.
import * as THREE from 'three'
import { pieces, matOf, type Piece } from './kit.ts'
import { stage, type Look } from './stage.ts'
import { view, type View } from './views.ts'
const q = new URLSearchParams(location.search), what = q.get('what') ?? 'tower'
if (what === 'tower') await import('./tower.ts'); else await import('./ideas.ts').then(m => m.idea(what))
const tex = await new THREE.TextureLoader().loadAsync('sheet/tower-sheet.png?' + Date.now()).catch(() => null); if (tex) { tex.flipY = false; tex.anisotropy = 8; tex.colorSpace = THREE.NoColorSpace }
const only = q.get('only')?.split(','), not = q.get('not')?.split(','), list: Piece[] = pieces.filter(p => (!only || only.some(o => p.name.startsWith(o))) && !not?.some(o => p.name.startsWith(o))), S = stage(list, tex)
interface Job { view: string; look: Look; x?: number; y?: number; w?: number; h?: number; k?: number; ss?: number; o?: Partial<View> }
/** one picture as a data address; x y w h cut a piece out of it, k makes it bigger or smaller, ss = how many times finer it is drawn first */
const take = (j: Job): string => { const v = { ...view(j.view), ...j.o }, c = S.shoot(v, j.look, j.ss ?? 3), w = j.w ?? v.w, h = j.h ?? v.h, k = j.k ?? 1, o = document.createElement('canvas'); o.width = Math.round(w * k); o.height = Math.round(h * k); const x = o.getContext('2d')!; x.imageSmoothingQuality = 'high'; x.drawImage(c, j.x ?? 0, j.y ?? 0, w, h, 0, 0, o.width, o.height); return o.toDataURL('image/png') }
Object.assign(window, { take, ready: true, info: { pieces: list.length, tris: S.tris, per: S.per, mats: Object.fromEntries(matOf) }, pieces })
