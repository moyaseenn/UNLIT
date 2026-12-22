import { pieces, matOf, own } from '../../../tower/tower/src/kit.ts'
import '../../../tower/tower/src/tower.ts'
console.log(pieces.length, 'pieces', pieces.reduce((s, p) => s + p.S.p.length / 3, 0), 'triangles', new Set(matOf.values()).size, 'materials', [...own].join(' '))
