/**
 * The part of Node's Buffer that isomorphic-git uses, for places without Node.
 *
 * isomorphic-git reads and writes Git's own binary formats through a global
 * called Buffer. Browsers have none. This class is a Uint8Array with the
 * methods that library calls, and nothing else. It is installed only inside
 * the Git worker, so no other library on the page mistakes the page for Node.
 */

type Encoding = 'utf8' | 'hex' | 'base64'

const utf8Out = new TextDecoder()
const utf8In = new TextEncoder()

function encode(text: string, encoding: Encoding): Uint8Array<ArrayBuffer> {
  if (encoding === 'hex') {
    const out = new Uint8Array(text.length >> 1)
    for (let i = 0; i < out.length; i++) out[i] = parseInt(text.slice(i * 2, i * 2 + 2), 16)
    return out
  }
  if (encoding === 'base64') return Uint8Array.from(atob(text), c => c.charCodeAt(0))
  return utf8In.encode(text)
}

export class Bytes extends Uint8Array {
  /** Like Node: text is encoded, an ArrayBuffer is shared, anything else is copied. */
  // The library passes every one of these shapes, so the signature stays open.
  static override from(value: unknown, encodingOrOffset?: unknown, length?: unknown): Bytes {
    if (typeof value === 'string') {
      const raw = encode(value, (encodingOrOffset as Encoding | undefined) ?? 'utf8')
      return new Bytes(raw.buffer, raw.byteOffset, raw.byteLength)
    }
    if (value instanceof ArrayBuffer) {
      return new Bytes(value, encodingOrOffset as number | undefined, length as number | undefined)
    }
    const items = value as ArrayLike<number>
    const out = new Bytes(items.length)
    out.set(items)
    return out
  }

  static alloc(size: number): Bytes {
    return new Bytes(size)
  }

  static concat(parts: readonly Uint8Array[], total?: number): Bytes {
    const out = new Bytes(total ?? parts.reduce((sum, part) => sum + part.length, 0))
    let at = 0
    for (const part of parts) {
      out.set(part, at)
      at += part.length
    }
    return out
  }

  static isBuffer(value: unknown): boolean {
    return value instanceof Bytes
  }

  /** Node's slice shares memory, unlike Uint8Array's. The index writer relies on it. */
  override slice(start?: number, end?: number): Uint8Array<ArrayBuffer> {
    return this.subarray(start, end) as Uint8Array<ArrayBuffer>
  }

  copy(target: Uint8Array, at = 0, start = 0, end = this.length): number {
    const part = this.subarray(start, Math.min(end, start + target.length - at))
    target.set(part, at)
    return part.length
  }

  /** write(text, encoding) or write(text, offset, length, encoding), as in Node. */
  write(text: string, offset?: number | Encoding, length?: number, encoding: Encoding = 'utf8'): number {
    const at = typeof offset === 'number' ? offset : 0
    const raw = encode(text, typeof offset === 'string' ? offset : encoding)
    const part = raw.subarray(0, Math.min(length ?? raw.length, this.length - at))
    this.set(part, at)
    return part.length
  }

  // Uint8Array's own toString takes no arguments and joins numbers with commas.
  override toString(encoding: Encoding = 'utf8', start = 0, end = this.length): string {
    const part = this.subarray(start, end)
    if (encoding === 'hex') {
      let out = ''
      for (const byte of part) out += byte.toString(16).padStart(2, '0')
      return out
    }
    if (encoding === 'base64') return btoa(String.fromCharCode(...part))
    return utf8Out.decode(part)
  }

  private get view(): DataView {
    return new DataView(this.buffer, this.byteOffset, this.byteLength)
  }

  readUInt8(at: number): number {
    return this.view.getUint8(at)
  }
  readUInt16BE(at: number): number {
    return this.view.getUint16(at)
  }
  readUInt32BE(at: number): number {
    return this.view.getUint32(at)
  }
  writeUInt8(value: number, at: number): number {
    this.view.setUint8(at, value)
    return at + 1
  }
  writeUInt16BE(value: number, at: number): number {
    this.view.setUint16(at, value)
    return at + 2
  }
  writeUInt32BE(value: number, at: number): number {
    this.view.setUint32(at, value)
    return at + 4
  }
}

const place = globalThis as unknown as { Buffer?: unknown }
if (typeof place.Buffer === 'undefined') place.Buffer = Bytes
