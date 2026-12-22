// Gets painted sheets ready beside the game, so no picture of the game ever waits for one. paper.ts asks for them.
import { unfold, type Picture } from './unfold'

export interface Ask { id: number; bytes: ArrayBuffer; fine: number }
export type Answer = { id: number } & (Picture | { error: string })

const post = self.postMessage.bind(self) as (m: Answer, move?: Transferable[]) => void
let canvas: OffscreenCanvas | undefined
self.onmessage = async (e: MessageEvent<Ask>) => {
  const { id, bytes, fine } = e.data
  try { const p = await unfold(bytes, fine, (canvas ??= new OffscreenCanvas(1, 1))); post({ id, ...p }, [p.data.buffer]) } catch (error) { post({ id, error: String(error) }) }
}
