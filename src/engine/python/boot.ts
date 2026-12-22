/**
 * Starts Python from bytes that are already here.
 *
 * Pyodide's loader expects a server: it fetches its files by URL. A page opened
 * by double-click has none, so inside this worker fetch() and the streaming
 * compiler are replaced by versions that hand over what the page sent along.
 * tools/assets-python.mjs prepares those files.
 */
import { loadPyodide, type PyodideInterface } from 'pyodide'
import type { Driver } from './session'

export interface Runtime {
  /** pyodide.asm.js: the body of a function that gives Emscripten's module maker and an empty package list. */
  glue: string
  /** python_stdlib.zip */
  library: ArrayBuffer
  /** pyodide.asm.wasm, or the same already compiled by an earlier worker. */
  wasm: ArrayBuffer | WebAssembly.Module
}

type Options = NonNullable<Parameters<typeof loadPyodide>[0]>
type Glue = () => { create: NonNullable<Options['createPyodideModule']>; lock: NonNullable<Options['lockFileContents']> }

/** Never contacted; the loader only needs something to put file names behind. */
const NOWHERE = 'https://unlit.invalid/'

/**
 * A program that asks for more gets a MemoryError. Without this the browser would
 * go on giving, up to 4 GB, and an old laptop would grind to a halt first.
 */
const MOST_MEMORY = 512 * 1024 * 1024

const sources = import.meta.glob<string>('./*.py', { query: '?raw', import: 'default', eager: true })

export async function boot({ glue, library, wasm }: Runtime): Promise<{ driver: Driver; module: WebAssembly.Module; heap: () => number }> {
  const module = wasm instanceof WebAssembly.Module ? wasm : await WebAssembly.compile(wasm)
  WebAssembly.instantiateStreaming = async (_source, imports) =>
    ({ module, instance: await WebAssembly.instantiate(module, imports) })
  globalThis.fetch = async url => new Response(String(url).endsWith('.zip') ? library : null)
  capMemory()

  const { create, lock } = (new Function(glue) as Glue)()
  const python = await loadPyodide({
    indexURL: NOWHERE,
    createPyodideModule: create,
    lockFileContents: lock,
    // Sets of words come out in the same order on every laptop and in every run.
    env: { PYTHONHASHSEED: '0' },
    stdout: () => {},
    stderr: () => {},
  })
  const { _module } = python as unknown as { _module: { HEAPU8: Uint8Array } }
  return { driver: install(python), module, heap: () => _module.HEAPU8.byteLength }
}

function capMemory(): void {
  const grow = WebAssembly.Memory.prototype.grow
  WebAssembly.Memory.prototype.grow = function (pages) {
    if (this.buffer.byteLength + Number(pages) * 65536 > MOST_MEMORY) throw new RangeError('that is enough memory')
    return grow.call(this, pages)
  }
}

/** Puts driver.py and its neighbours into Python as the package `unlit`, and takes out what only Python in a browser has. */
export function install(python: PyodideInterface): Driver {
  python.unregisterJsModule('js')
  python.unregisterJsModule('pyodide_js')
  python.FS.mkdirTree('/unlit/unlit')
  for (const [path, text] of Object.entries(sources)) python.FS.writeFile(path.replace('./', '/unlit/unlit/'), text)
  python.runPython('import sys; sys.path.append("/unlit")')
  const { load, check, story } = python.pyimport('unlit.driver') as Driver
  return { load, check, story }
}
