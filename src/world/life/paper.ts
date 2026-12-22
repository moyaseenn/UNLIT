// The painted sheets of everything that lives, one picture each: the upper half is colour, the lower half is black ink that is painted on.
// A sheet comes when it's there, nobody waits for it. Until then the animal is one calm colour.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, UnsignedByteType, type Texture } from 'three'
import { assetBytes, forgetAsset } from '../../platform/assets'
import type { V2 } from './flesh'

/** A part's place on a sheet: left and top in dots, the corner of the side view that lies there (left, upper), dots to the metre, how much of the view there is room for */
export interface Place { at: V2; from: V2; k: number; size: V2 }
export const onSheet = (p: Place, x: number, y: number): V2 => [p.at[0] + (x - p.from[0]) * p.k, p.at[1] + (p.from[1] - y) * p.k]

const here = new Map<string, DataTexture>()
/** public/assets/paint/<name>.webp as a texture: colour, and ink in the fourth channel. calm: the colour until the picture is there */
export function sheetOf(name: string, calm: [number, number, number] = [150, 140, 132]): DataTexture {
  const old = here.get(name); if (old) return old
  const t = new DataTexture(new Uint8Array([...calm, 0]), 1, 1, RGBAFormat, UnsignedByteType); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; here.set(name, t)
  void open(name).then(p => { t.dispose(); t.image = p; t.needsUpdate = true }, e => console.warn(`no paint for the ${name}:`, e)); return t
}
/** is its picture there already? */
export const painted = (t: Texture): boolean => ((t.image as { width?: number } | null)?.width ?? 0) > 1
async function open(name: string): Promise<{ data: Uint8Array<ArrayBuffer>; width: number; height: number }> {
  const file = `paint/${name}.webp`, pic = await createImageBitmap(new Blob([await assetBytes(file)], { type: 'image/webp' }), { colorSpaceConversion: 'none' }); forgetAsset(file)
  const width = pic.width, height = pic.height / 2, c = document.createElement('canvas'); c.width = width; c.height = pic.height; const g = c.getContext('2d', { willReadFrequently: true })!; g.drawImage(pic, 0, 0); pic.close()
  const all = g.getImageData(0, 0, width, height * 2).data, data = new Uint8Array(width * height * 4), ink = data.length; for (let i = 0; i < ink; i += 4) { data[i] = all[i]!; data[i + 1] = all[i + 1]!; data[i + 2] = all[i + 2]!; data[i + 3] = all[ink + i]! }
  return { data, width, height }
}
