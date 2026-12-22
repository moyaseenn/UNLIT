// How a painted sheet gets ready for the graphics card. It's its own file because it runs beside the game (unfold.worker.ts), and in the game only where a browser can't do that.

/** as many dots wide and high as it says, four numbers each: red, green, blue, and how much black ink lies on it */
export interface Picture { data: Uint8Array<ArrayBuffer> | null; width: number; height: number }

/** The upper half of the file is colour, the lower half is ink. fine: 1 all of it, 0.5 half as many dots each way. c: a canvas to do it on */
export async function unfold(bytes: ArrayBuffer, fine: number, c: HTMLCanvasElement | OffscreenCanvas): Promise<Picture & { data: Uint8Array<ArrayBuffer> }> {
  const pic = await createImageBitmap(new Blob([bytes], { type: 'image/webp' }), { colorSpaceConversion: 'none' }), half = pic.height / 2, width = Math.round(pic.width * fine), height = Math.round(half * fine); c.width = width; c.height = height * 2
  const g = c.getContext('2d', { willReadFrequently: true }) as OffscreenCanvasRenderingContext2D; g.imageSmoothingQuality = 'high'; for (const k of [0, 1]) g.drawImage(pic, 0, half * k, pic.width, half, 0, height * k, width, height); pic.close()
  const all = g.getImageData(0, 0, width, height * 2).data, ink = width * height * 4; for (let i = 0; i < ink; i += 4) all[i + 3] = all[ink + i]!
  return { data: new Uint8Array(all.slice(0, ink).buffer), width, height } // (a copy of just the upper half, so it can move from one thread to the other)
}
