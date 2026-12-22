/**
 * The helper thread: takes orders for sounds and sends back samples.
 */
import type { Delivery, Order } from './bank'
import { forge } from './forge'

const post = (message: Delivery, transfer: Transferable[]) => (self as unknown as { postMessage(m: Delivery, t: Transferable[]): void }).postMessage(message, transfer)

self.onmessage = (e: MessageEvent<Order>) => {
  const { id, spec, rate } = e.data
  const channels = forge(spec, rate)
  post({ id, channels }, channels.map(c => c.buffer))
}
