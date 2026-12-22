import { Group } from 'three'
/** stands in for render/paint/body.ts: keeps the bones and the surface */
export class Body { mesh = new Group(); bones: number[][] = []; picks: number[] = []; geometry: any; constructor(..._: unknown[]) { this.geometry = _[1] } pose(b: number[][]) { this.bones = b } pick(i: number, n: number) { this.picks[i] = n } }
