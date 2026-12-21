/**
 * Big binary files (the Python and Java runtimes, sound, fonts that are too big
 * to inline). In dev they are fetched from /assets. In the packed single file
 * they sit in <script type="unlit/asset"> tags, gzipped and base64-encoded, so
 * the game opens by double-click with no server and no internet.
 */

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const native = (Uint8Array as unknown as { fromBase64?: (s: string) => Uint8Array<ArrayBuffer> }).fromBase64
  if (native) return native(text)
  const bin = atob(text)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

const cache = new Map<string, Promise<ArrayBuffer>>()

async function load(name: string): Promise<ArrayBuffer> {
  const tag = document.querySelector<HTMLScriptElement>(`script[type="unlit/asset"][data-name="${name}"]`)
  if (!tag) {
    const res = await fetch(new URL(`assets/${name}`, document.baseURI))
    if (!res.ok) throw new Error(`missing asset ${name}`)
    return res.arrayBuffer()
  }
  const packed = fromBase64((tag.textContent ?? '').trim())
  const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}

/** Bytes of public/assets/<name>. Each caller gets its own copy, so it can be transferred to a worker. */
export async function assetBytes(name: string): Promise<ArrayBuffer> {
  let wait = cache.get(name)
  if (!wait) {
    wait = load(name)
    cache.set(name, wait)
    wait.catch(() => cache.delete(name))
  }
  return (await wait).slice(0)
}

export async function assetText(name: string): Promise<string> {
  return new TextDecoder().decode(await assetBytes(name))
}

/** Drop the cached copy of a file that will not be needed again. */
export function forgetAsset(name: string): void {
  cache.delete(name)
}
