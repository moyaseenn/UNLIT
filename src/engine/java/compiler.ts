/**
 * From the player's text to a program that can run: javac, then weave.ts, then TeaVM.
 * All of it happens in this page, most of it inside one WebAssembly module.
 */
import type { RunError } from '../types.ts'
import { compileError, type Diagnostic } from './errors.ts'
import { compile, hasStrings, readLoader, type Imports, type Javac } from './loader.ts'
import type { Built } from './machine.ts'
import { loopsOf, shapeOf, tidy, type Program } from './source.ts'
import { entry, weave } from './weave.ts'

/** public/assets/java */
export interface Files {
  loader: string
  compiler: ArrayBuffer | WebAssembly.Module
  sdk: ArrayBuffer
  library: ArrayBuffer
}

/** What javac made of a program. */
export type Classes = Map<string, Uint8Array>

export class Compiler {
  /** the compiler itself, for the next worker */
  readonly module: WebAssembly.Module
  /** what every program may import */
  readonly base: Imports = {}
  private readonly javac: Javac
  private readonly found: Diagnostic[] = []

  private constructor(module: WebAssembly.Module, javac: Javac) {
    this.module = module
    this.javac = javac
    javac.onDiagnostic(d => {
      // The object is only good for as long as this call.
      const { severity, lineNumber, startPosition, position, endPosition, message } = d
      this.found.push({ severity, lineNumber, startPosition, position, endPosition, message })
    })
  }

  static async start(files: Files): Promise<Compiler> {
    const loader = readLoader(files.loader)
    const given = files.compiler instanceof ArrayBuffer ? new Int8Array(files.compiler) : files.compiler
    const { exports, module } = await loader.load(given)
    const javac = exports.createCompiler()
    javac.setSdk(new Int8Array(files.sdk))
    javac.setTeaVMClasslib(new Int8Array(files.library))
    const compiler = new Compiler(module, javac)
    loader.defaults(compiler.base, {}, await hasStrings())
    return compiler
  }

  /** The classes of a program, or the error that keeps it from having any. */
  classes(program: Program, code: string): Classes | RunError {
    const { javac, found } = this
    found.length = 0
    javac.clearSourceFiles()
    javac.clearOutputFiles()
    javac.addSourceFile(program.path, program.text)
    if (!javac.compile()) return compileError(found, program, tidy(code))
    return new Map(javac.listOutputFiles().map(name => [name, Uint8Array.from(javac.getOutputFile(name), b => b & 255)]))
  }

  /** Classes, made ready to run and to be watched. `asks` when the program is given input. */
  async build(program: Program, classes: Classes, asks: boolean): Promise<Built | RunError> {
    const { javac, found } = this
    const rows = program.text.split('\n')
    const closes = (n: number) => /^[\s)}\];]*$/.test(rows[n - 1] ?? '')
    const woven = weave(classes, { line: program.line, closes, bodies: shapeOf(program.text), asks })
    found.length = 0
    javac.clearOutputFiles()
    for (const [name, bytes] of woven.classes) javac.addOutputClassFile(name, new Int8Array(bytes))
    javac.addOutputClassFile('unlit/Entry.class', new Int8Array(entry(program.starts)))
    if (!javac.generateWebAssembly({ outputName: 'app', mainClass: 'unlit.Boot', optimizationLevel: 'SIMPLE' })) {
      // Something the compiler offers and the library lacks.
      const missing = found.find(d => d.severity === 'error')?.message ?? 'no program was made'
      return { kind: 'Compile', message: missing.replace(/^(Class|Method|Field) (.*) was not found$/, 'this Java has no $2') }
    }
    return { module: await compile(new Int8Array(javac.getWebAssemblyOutputFile('app.wasm'))), woven, loops: loopsOf(program), file: program.path }
  }
}
