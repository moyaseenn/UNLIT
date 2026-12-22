/** The package's own loader (public/assets/java/loader.js) and the compiler it starts, as TypeScript sees them. */
import type { Diagnostic } from './errors.ts'

export type Imports = Record<string, Record<string, unknown>>

export interface Loader {
  /** Fills `into` with everything a program of TeaVM may import. */
  defaults(into: Imports, own: object, strings: boolean): unknown
  load(compiler: WebAssembly.Module | Int8Array): Promise<{ exports: { createCompiler(): Javac }; module: WebAssembly.Module }>
}

/** javac and TeaVM in one. Files have plain names, without folders for the sources. */
export interface Javac {
  /** the classes a program may name */
  setSdk(archive: Int8Array): void
  /** the classes TeaVM builds it from */
  setTeaVMClasslib(archive: Int8Array): void
  onDiagnostic(hear: (d: Diagnostic) => void): unknown
  clearSourceFiles(): void
  addSourceFile(name: string, text: string): void
  compile(): boolean
  clearOutputFiles(): void
  listOutputFiles(): string[]
  getOutputFile(name: string): Int8Array
  addOutputClassFile(name: string, bytes: Int8Array): void
  generateWebAssembly(options: { outputName: string; mainClass: string; optimizationLevel: 'SIMPLE' }): boolean
  getWebAssemblyOutputFile(name: string): Int8Array
}

export const readLoader = (text: string): Loader => new Function(text)() as Loader

/** WebAssembly may use the browser's own text functions. Browsers before 2025 lack them, and the loader then brings its own. */
const BUILTINS = { builtins: ['js-string'] } as WebAssemblyCompileOptions
export interface WebAssemblyCompileOptions {
  builtins?: string[]
}

/** (module (import "wasm:js-string" "length" (func (param externref) (result i32)))) */
const ASKS_FOR_STRINGS = Uint8Array.from([
  0, 97, 115, 109, 1, 0, 0, 0, 1, 6, 1, 96, 1, 111, 1, 127, 2, 25, 1, 14, ...new TextEncoder().encode('wasm:js-string'), 6, ...new TextEncoder().encode('length'), 0, 0,
])

type Compile = (bytes: BufferSource, options: WebAssemblyCompileOptions) => Promise<WebAssembly.Module>

export const compile = (bytes: BufferSource): Promise<WebAssembly.Module> => (WebAssembly.compile as Compile)(bytes, BUILTINS)

export async function hasStrings(): Promise<boolean> {
  try {
    // Without the builtins, somebody else would have to provide the function, and nobody does.
    await WebAssembly.instantiate(await compile(ASKS_FOR_STRINGS), {})
    return true
  } catch {
    return false
  }
}
