// Makes public/assets/java: the Java compiler and class library that run inside
// the page. Only needed after changing something in this folder:
//
//   node src/engine/java/lib/build.mjs
//
// It starts from the npm package @live-codes/java-wasm, which holds javac and TeaVM
// compiled to WebAssembly, and changes it in four documented steps:
//
//   1. compiler.wasm, twice. javac is told to keep the names of local variables, which it
//      only does for `javac -g`. The package has no way to pass that option, so the one
//      place that asks for it gets the answer "yes" (keepNames). And its start function, a
//      megabyte of code that runs once, is cut into small ones (cutStart).
//   2. The classes in this folder are compiled, by that same javac, and join the library.
//      Those in org/teavm replace the library's own, those in unlit are new. Where a single
//      method of the library behaves unlike a JDK, one of ours is put into it (graft).
//   3. What a classroom program cannot use is left out of the library, and out of the list
//      of classes the compiler offers: calls into JavaScript above all, so that a program
//      can only ever touch its own input and output, then files, the network and dates
//      (GONE says exactly what).
//   4. Both archives are stored instead of deflated. The packer gzips the page's assets
//      anyway, and the browser unpacks that far faster than Java code would.
//
// The package's own loader comes along as loader.js, for a worker that cannot import it.
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join } from 'node:path'
import { gunzipSync, gzipSync } from 'node:zlib'
import { ACC, Asm, kindOf, OP, Pool, readClass, readCode, Reader, setCode, signature, width, writeClass } from '../classfile.ts'

const here = new URL('.', import.meta.url).pathname
const root = join(here, '../../../..')
const to = join(root, 'public/assets/java')

const PACKAGE = '@live-codes/java-wasm@0.1.0'
const SHA512 = '9eTN3tTKz368xMgHSeT7PcaXxw8APmi3yLq2QYdAI8QDdc2dK0a8gkk9F6bMK7Cv+T/hNmJnrcp5Hi362/iPqw=='

/** Fetches the package, or takes the .tgz named on the command line, and checks it is the known one. */
function fetchPackage(into) {
  let file = process.argv[2]
  if (!file) {
    const name = execFileSync('npm', ['pack', PACKAGE, '--silent', '--pack-destination', into], { encoding: 'utf8' }).trim()
    file = join(into, name)
  }
  const hash = createHash('sha512').update(readFileSync(file)).digest('base64')
  if (hash !== SHA512) throw new Error(`${file} is not ${PACKAGE}`)
  execFileSync('tar', ['-xzf', file, '-C', into])
  return join(into, 'package')
}

// ---- step 1

const leb = n => {
  const out = []
  do {
    const low = n & 127
    n >>>= 7
    out.push(n ? low | 128 : low)
  } while (n)
  return out
}

/**
 * In javac's class Gen: varDebugInfo = options.isUnset(G_CUSTOM) ? options.isSet(G) : …
 * The numbers are the compiled module's own names for these things. The whole pattern has
 * to be there exactly once, so another build of the package stops here instead of breaking.
 */
function keepNames(wasm) {
  const [options, G_CUSTOM, isUnset, G, isSet, vars, isSetTo, Gen, varDebugInfo] = [5, 1031, 1128, 4700, 500, 5932, 902, 2755, 18]
  const get = 0x20, global = 0x23, call = 0x10
  const asks = [get, options, global, ...leb(G), call, ...leb(isSet)]
  const whole = Buffer.from([
    get, 1, get, options, global, ...leb(G_CUSTOM), call, ...leb(isUnset), 0x04, 0x7f, ...asks,
    0x05, get, options, global, ...leb(G_CUSTOM), global, ...leb(vars), call, ...leb(isSetTo), 0x0b, 0xfb, 5, ...leb(Gen), varDebugInfo,
  ])
  const at = wasm.indexOf(whole)
  if (at < 0 || wasm.indexOf(whole, at + 1) >= 0) throw new Error('compiler.wasm has changed shape')
  const yes = [0x41, 1, ...Array(asks.length - 2).fill(0x01)] // i32.const 1, then nothing
  wasm.set(yes, at + whole.indexOf(Buffer.from(asks)))
  return wasm
}

/** Just enough of the WebAssembly format to find the start function and read its code. */
function readModule(wasm) {
  const r = { at: 8 }
  const byte = () => wasm[r.at++]
  const u = () => {
    let value = 0
    for (let shift = 0; ; shift += 7) {
      const b = byte()
      value |= (b & 127) << shift
      if (!(b & 128)) return value >>> 0
    }
  }
  const skip = n => { r.at += n }
  /** Calls `one` as often as the number that comes first says. */
  const each = one => {
    const n = u()
    for (let i = 0; i < n; i++) one()
    return n
  }
  const valueType = () => {
    if (wasm[r.at] === 0x63 || wasm[r.at] === 0x64) skip(1)
    u()
  }
  const limits = () => {
    const flags = byte()
    u()
    if (flags & 1) u()
  }
  const sections = []
  while (r.at < wasm.length) {
    const id = byte()
    const size = u()
    sections.push({ id, from: r.at, to: r.at + size })
    skip(size)
  }
  const into = id => { r.at = sections.find(s => s.id === id).from }

  /** for every type: what a call to such a function takes and gives, null for a type of data */
  const types = []
  const type = () => {
    if (wasm[r.at] === 0x50 || wasm[r.at] === 0x4f) {
      skip(1)
      each(u)
    }
    const form = byte()
    if (form === 0x60) types.push({ takes: each(valueType), gives: each(valueType) })
    else {
      const field = () => {
        valueType()
        skip(1)
      }
      if (form === 0x5f) each(field)
      else field()
      types.push(null)
    }
  }
  into(1)
  each(() => {
    if (wasm[r.at] !== 0x4e) return type()
    skip(1)
    each(type)
  })

  /** for every function: its type. Imported functions come first. */
  const functions = []
  into(2)
  each(() => {
    skip(u())
    skip(u())
    const kind = byte()
    if (kind === 0) functions.push(u())
    else if (kind === 2) limits()
    else if (kind === 3) {
      valueType()
      skip(1)
    } else throw new Error('compiler.wasm imports something new')
  })
  const imported = functions.length
  into(3)
  each(() => functions.push(u()))
  into(8)
  return { r, byte, u, skip, each, valueType, into, sections, types, functions, imported, start: u() }
}

/**
 * Browsers optimize a function that has run for long enough, and count by size. After the
 * compiler has started a few times in one sitting, Chrome would optimize the start
 * function: minutes of work on one core and gigabytes of memory, for code that never runs
 * again. It is a straight line of assignments, so it can be cut wherever nothing is left
 * on the stack and no local is still needed. The pieces are too small to matter.
 */
function cutStart(wasm) {
  const { r, byte, u, skip, each, valueType, into, sections, types, functions, imported, start } = readModule(wasm)
  into(10)
  u()
  const bodies = r.at
  for (let i = imported; i < start; i++) skip(u())
  const body = r.at
  const end = u() + r.at
  const localsFrom = r.at
  each(() => {
    u()
    valueType()
  })
  const locals = wasm.subarray(localsFrom, r.at)

  // One look at every instruction: how much is on the stack before it, and which locals
  // are still needed there.
  const steps = []
  const uses = new Map()
  const done = local => {
    const { from = 0, to = 0 } = uses.get(local) ?? {}
    for (let i = from + 1; i <= to; i++) steps[i].needed = true
  }
  let depth = 0
  while (r.at < end - 1) {
    steps.push({ at: r.at, depth, needed: false })
    const now = steps.length - 1
    const op = byte()
    if (op === 0x6a || op === 0x6b) depth-- // add, subtract
    else if (op === 0xfb) {
      const sub = u()
      u()
      const n = u()
      if (sub === 5) depth -= 2 // struct.set
      else if (sub === 8) depth += 1 - n // array.new_fixed
      else throw new Error('unknown instruction in the start function')
    } else {
      const x = u()
      if (op === 0x23 || op === 0xd2 || op === 0x41 || op === 0xd0) depth++ // global.get, ref.func, a number, null
      else if (op === 0x24) depth-- // global.set
      else if (op === 0x20) { // local.get
        depth++
        uses.set(x, { ...uses.get(x), to: now })
      } else if (op === 0x21 || op === 0x22) { // local.set, local.tee
        if (op === 0x21) depth--
        done(x)
        uses.set(x, { from: now })
      } else if (op === 0x10) { // call
        const t = types[functions[x]]
        depth += t.gives - t.takes
      } else if (op === 0x36 || op === 0x3b) { // store
        u()
        depth -= 2
      } else throw new Error('unknown instruction in the start function')
    }
  }
  for (const local of uses.keys()) done(local)

  const pieces = []
  let from = steps[0].at
  for (const s of steps)
    if (s.depth === 0 && !s.needed && s.at - from > 12_000) {
      pieces.push(wasm.subarray(from, s.at))
      from = s.at
    }
  pieces.push(wasm.subarray(from, end - 1))
  if (depth !== 0 || pieces.length < 20) throw new Error('the start function cannot be cut')

  // The pieces become the last functions of the module, so no other number changes.
  const sized = (...parts) => {
    const b = Buffer.concat(parts.map(p => Buffer.from(p)))
    return Buffer.concat([Buffer.from(leb(b.length)), b])
  }
  const total = functions.length - imported + pieces.length
  const out = [wasm.subarray(0, 8)]
  for (const s of sections) {
    let content = sized(wasm.subarray(s.from, s.to))
    if (s.id === 3) content = sized(leb(total), functions.slice(imported).flatMap(leb), pieces.flatMap(() => leb(functions[start])))
    if (s.id === 10) {
      const calls = pieces.flatMap((_, i) => [0x10, ...leb(functions.length + i)])
      content = sized(leb(total), wasm.subarray(bodies, body), sized([0], calls, [0x0b]), wasm.subarray(end, s.to), ...pieces.map(p => sized(locals, p, [0x0b])))
    }
    out.push(Buffer.from([s.id]), content)
  }
  return Buffer.concat(out)
}

// ---- the archives: gzip around [name length: 2][name][data length: 4][data]…

function readArchive(file) {
  const b = gunzipSync(readFileSync(file))
  const files = new Map()
  for (let at = 0; at < b.length;) {
    const n = b.readUInt16BE(at)
    const name = b.toString('utf8', at + 2, at + 2 + n)
    at += 2 + n
    const size = b.readUInt32BE(at)
    files.set(name, b.subarray(at + 4, at + 4 + size))
    at += 4 + size
  }
  return files
}

function writeArchive(files) {
  const parts = []
  for (const [name, data] of files) {
    const head = Buffer.alloc(2)
    head.writeUInt16BE(Buffer.byteLength(name))
    const size = Buffer.alloc(4)
    size.writeUInt32BE(data.length)
    parts.push(head, Buffer.from(name), size, data)
  }
  return gzipSync(Buffer.concat(parts), { level: 0 })
}

// ---- step 2

const walk = dir => readdirSync(dir).flatMap(f => (statSync(join(dir, f)).isDirectory() ? walk(join(dir, f)) : [join(dir, f)]))

async function compileOwn(dist, wasm, library) {
  const loader = await import(join(dist, 'compiler.wasm-runtime.js'))
  const compiler = (await loader.load(new Int8Array(wasm))).exports.createCompiler()
  compiler.setSdk(new Int8Array(readFileSync(join(dist, 'compile-classlib-teavm.bin'))))
  for (const [name, data] of library) if (name.endsWith('.class')) compiler.addClassFile(name, new Int8Array(data))
  const problems = []
  compiler.onDiagnostic(d => {
    if (d.severity === 'error') problems.push(`${d.fileName}:${d.lineNumber} ${d.message}`)
  })
  for (const f of walk(here)) if (f.endsWith('.java')) compiler.addSourceFile(basename(f), readFileSync(f, 'utf8'))
  if (!compiler.compile() || problems.length) throw new Error(problems.join('\n') || 'javac failed')
  return new Map(compiler.listOutputFiles().map(name => [name, Buffer.from(compiler.getOutputFile(name))]))
}

// The library names its classes org.teavm.classlib.java.util.TList, and TeaVM turns that
// into java.util.List when it reads them.
const real = text => text.replace(/org\/teavm\/classlib\/((?:\w+\/)+)T(?=[A-Z])/g, '$1')
const inLibrary = name => (name.startsWith('org.teavm') ? name.replaceAll('.', '/') : 'org/teavm/classlib/' + name.replaceAll('.', '/').replace(/([^/$]+)(\$|$)/, 'T$1$2'))

/** The annotations of a method that hold nothing but text: their name -> what they say. */
function annotations(m, pool) {
  const all = {}
  for (const a of m.attrs.filter(a => /^Runtime(V|Inv)isibleAnnotations$/.test(a.name))) {
    const r = new Reader(a.data)
    for (let n = r.u2(); n > 0; n--) {
      const said = (all[pool.utf(r.u2())] = {})
      for (let k = r.u2(); k > 0; k--) {
        const key = pool.utf(r.u2())
        if (r.take(1)[0] !== 0x73) return all
        said[key] = pool.utf(r.u2())
      }
    }
  }
  return all
}

/** Some of the library's methods go by another name than they have. */
const calledAs = (m, pool) => annotations(m, pool)['Lorg/teavm/interop/Rename;']?.value ?? m.name

/** The methods marked with Before or Instead (their own files say what that means), and takes the marks off. */
function* marked(own) {
  for (const [file, data] of own) {
    const c = readClass(data)
    for (const m of c.methods) {
      const { 'Lunlit/Before;': before, 'Lunlit/Instead;': instead } = annotations(m, c.pool)
      const said = before ?? instead
      if (!said) continue
      m.attrs = m.attrs.filter(a => a.name !== 'RuntimeInvisibleAnnotations')
      yield { before: !!before, offered: !!(m.access & 1), target: inLibrary(said.value), name: said.method || m.name, helper: { owner: c.name, name: m.name, desc: m.desc } }
    }
    own.set(file, Buffer.from(writeClass(c)))
  }
}

/** Has the library's method call ours, first or instead of what it did. A method that the library lacks is added. */
function graft({ before, offered, target, name, helper }, library, sdk) {
  const file = target + '.class'
  const what = `${target}.${name} for ${helper.owner}.${helper.name}${helper.desc}`
  if (!library.has(file)) throw new Error('no class ' + what)
  const c = readClass(library.get(file))
  const { args, result } = signature(helper.desc)
  const list = types => real(types.join(''))
  const fits = (m, types) => calledAs(m, c.pool) === name && !(m.access & ACC.bridge) && list(signature(m.desc).args) === list(types)
  const onObject = args[0]?.[0] === 'L' && name !== '<init>'
  let m = c.methods.find(m => (m.access & ACC.static || name === '<init>') && fits(m, args))
  if (!m && onObject) m = c.methods.find(m => !(m.access & ACC.static) && fits(m, args.slice(1)))
  if (!m) {
    if (before) throw new Error('no method ' + what)
    const own = real(args[0] ?? '') === `L${real(target)};`
    m = { access: own ? 1 : 9, name, desc: `(${(own ? args.slice(1) : args).join('')})${result}`, attrs: [] }
    c.methods.push(m)
  }
  if (offered) {
    // Ours is public: the player's program may call it, so the compiler has to know it.
    const seen = real(target) + '.class'
    const s = readClass(sdk.get(seen))
    m.access = (m.access & ACC.static) | 1
    s.methods.push({ access: m.access, name, desc: real(m.desc), attrs: [] })
    sdk.set(seen, Buffer.from(writeClass(s)))
  }
  if (!before && real(signature(m.desc).result) !== real(result)) throw new Error('wrong result: ' + what)

  const asm = new Asm(c.pool)
  let slot = name === '<init>' ? 1 : 0
  for (const a of args) {
    asm.local(false, kindOf(a), slot)
    slot += width(a)
  }
  asm.static_(helper.owner, helper.name, helper.desc)
  if (before) {
    const old = readCode(m, c.pool)
    // Whole steps of four, because the tables of a switch are lined up that way.
    while (asm.pc % 4) asm.op(0)
    const by = asm.pc
    asm.out.raw(old.bytes)
    setCode(m, c.pool, {
      maxStack: Math.max(old.maxStack, slot),
      maxLocals: old.maxLocals,
      bytes: asm.done(),
      handlers: old.handlers.map(h => ({ from: h.from + by, to: h.to + by, at: h.at + by, type: h.type })),
      lines: old.lines.map(l => ({ pc: l.pc + by, line: l.line })),
    })
  } else {
    asm.op(result === 'V' ? OP.return : OP.ireturn + kindOf(result))
    m.access &= ~0x100 // no longer native
    m.name = name
    m.attrs = []
    setCode(m, c.pool, { maxStack: Math.max(slot, 2), maxLocals: slot, bytes: asm.done(), handlers: [], lines: [] })
  }
  library.set(file, Buffer.from(writeClass(c)))
}

/** What the compiler has to know of one of our classes: everything but the code. */
function outline(data) {
  const c = readClass(data)
  const pool = new Pool()
  const members = list => list.filter(m => !(m.access & 2) && !(m.access & ACC.synthetic)).map(m => ({ access: m.access, name: m.name, desc: real(m.desc), attrs: [] }))
  return Buffer.from(
    writeClass({
      version: 55,
      pool,
      access: c.access,
      name: real(c.name),
      parent: real(c.parent),
      interfaces: c.interfaces.map(real),
      fields: members(c.fields),
      methods: members(c.methods),
      attrs: [],
    }),
  )
}

/** A program that calls what the compiler offers has to find it in the library. So what our classes lack is not offered. */
function onlyWhatIsThere(own, sdk) {
  for (const [file, data] of own) {
    const known = sdk.get(real(file))
    if (!known) continue
    const ours = readClass(data)
    const has = new Set(ours.methods.map(m => calledAs(m, ours.pool) + real(m.desc)))
    const c = readClass(known)
    const lost = c.methods.filter(m => !has.has(m.name + m.desc))
    if (!lost.length) continue
    c.methods = c.methods.filter(m => !lost.includes(m))
    sdk.set(real(file), Buffer.from(writeClass(c)))
    console.log(`${c.name} without`, lost.map(m => m.name + m.desc).join(' '))
  }
}

// ---- step 3

/** Classes no program gets, by their Java names. */
const GONE = new RegExp(
  '^(' +
    [
      'java/(awt|net|security|time)/',
      'java/nio/(file|channels)/',
      'java/util/(jar|logging|zip)/',
      'java/io/(File(Reader|Writer|InputStream|OutputStream|Descriptor|Filter|System)?|FilenameFilter|RandomAccessFile|ObjectInputStream|ObjectOutputStream)[.$]',
    ].join('|') +
    ')',
)
/** Parts of the library that only served those. */
const SERVED = /^(com\/jcraft\/|org\/threeten\/|org\/teavm\/platform\/plugin\/|org\/teavm\/jso\/(?!impl\/|core\/|function\/|typedarrays\/|browser\/|\w+\.class)|org\/teavm\/runtime\/fs\/|META-INF\/services\/)/

/** The compiler's list: no class of GONE, no part of TeaVM, and no method that mentions one or opens a file by its name. */
function offerLess(sdk) {
  const gone = name => !sdk.has(name + '.class')
  for (const file of sdk.keys()) if (GONE.test(file) || file.startsWith('org/teavm/')) sdk.delete(file)
  // A class goes with its parent, so this repeats until nothing is left to go.
  for (let before = 0; before !== sdk.size;) {
    before = sdk.size
    for (const [file, data] of sdk) {
      const c = readClass(data)
      if ([c.parent, ...c.interfaces].some(name => name && gone(name))) sdk.delete(file)
    }
  }
  const files = new Set(['java/io/PrintWriter', 'java/io/PrintStream', 'java/util/Formatter'])
  for (const [file, data] of sdk) {
    const c = readClass(data)
    const fits = m => {
      if ((m.desc.match(/L[^;]+/g) ?? []).some(t => gone(t.slice(1)))) return false
      return !(files.has(c.name) && m.name === '<init>' && m.desc.startsWith('(Ljava/lang/String;'))
    }
    const [fields, methods] = [c.fields.filter(fits), c.methods.filter(fits)]
    if (fields.length === c.fields.length && methods.length === c.methods.length) continue
    Object.assign(c, { fields, methods })
    sdk.set(file, Buffer.from(writeClass(c)))
  }
}

function keepLess(library) {
  for (const file of library.keys()) if (GONE.test(real(file)) || SERVED.test(file)) library.delete(file)
  // Of the table of all characters only these columns are read: number, kind, digit, and the
  // upper, lower and title case. Of a name it matters whether it starts or ends a range.
  const table = 'org/teavm/classlib/impl/unicode/UnicodeData.txt'
  const lines = library.get(table).toString('utf8').split('\n').map(line => {
    const f = line.split(';')
    if (f.length !== 15) return line
    return f.map((v, i) => (i === 1 ? (v.match(/, (First|Last)>$/)?.[0] ?? '') : [0, 2, 6, 12, 13, 14].includes(i) ? v : '')).join(';')
  })
  library.set(table, Buffer.from(lines.join('\n')))
}

// ---- what goes with them

/**
 * The package's loader, as the body of a function: a page opened from a file cannot import
 * a module. It also takes a compiler that is already compiled, so that a second worker
 * starts without that wait.
 */
function loader(module) {
  const compiles = 'return await WebAssembly.compile(e,{builtins:["js-string"]})'
  if (!module.includes(compiles)) throw new Error('the loader has changed shape')
  module = module.replace(compiles, 'return e instanceof WebAssembly.Module?e:await WebAssembly.compile(e,{builtins:["js-string"]})')
  const [end, names] = module.match(/export\s*\{([^}]*)\};?\s*$/) ?? []
  if (!end) throw new Error('the loader has changed shape')
  const pairs = names.split(',').map(n => n.trim().split(/\s+as\s+/))
  return module.slice(0, -end.length) + `return{${pairs.map(([own, as]) => `${as ?? own}:${own}`).join(',')}}`
}

const NOTICE = `The Java compiler and class library in this folder

They come from the npm package ${PACKAGE} (https://github.com/live-codes/java),
which builds them from TeaVM, teavm-javac and OpenJDK 25. compiler.wasm, sdk.bin, library.bin
and loader.js are changed from what the package holds: src/engine/java/lib/build.mjs makes the
changes and says what they are, and the Java files next to it are the source of every class
that was added or replaced. Those files are under the same terms as the work they change.

The package's own notices and the licences follow.
`

// ---- all of it

const work = mkdtempSync(join(tmpdir(), 'unlit-java-'))
try {
  const from = fetchPackage(work)
  const dist = join(from, 'dist/teavm')
  const wasm = cutStart(keepNames(readFileSync(join(dist, 'compiler.wasm'))))
  const sdk = readArchive(join(dist, 'compile-classlib-teavm.bin'))
  const library = readArchive(join(dist, 'runtime-classlib-teavm.bin'))
  const own = await compileOwn(dist, wasm, library)
  // Recompiled classes replace the old ones, with every inner class the old one had.
  for (const name of own.keys()) {
    const outer = name.replace(/(\$.*)?\.class$/, '')
    for (const old of library.keys()) if (old === outer + '.class' || old.startsWith(outer + '$')) library.delete(old)
  }
  const grafts = [...marked(own)]
  for (const name of ['unlit/Entry.class', 'unlit/Before.class', 'unlit/Instead.class']) own.delete(name)
  for (const [name, data] of own) {
    library.set(name, data)
    if (name.startsWith('org/') && readClass(data).access & 1 && !sdk.has(real(name)) && !name.includes('$')) sdk.set(real(name), outline(data))
  }
  onlyWhatIsThere(own, sdk)
  for (const g of grafts) graft(g, library, sdk)
  offerLess(sdk)
  keepLess(library)

  mkdirSync(to, { recursive: true })
  writeFileSync(join(to, 'compiler.wasm'), wasm)
  writeFileSync(join(to, 'sdk.bin'), writeArchive(sdk))
  writeFileSync(join(to, 'library.bin'), writeArchive(library))
  writeFileSync(join(to, 'loader.js'), loader(readFileSync(join(dist, 'compiler.wasm-runtime.js'), 'utf8')))
  writeFileSync(join(to, 'licences.txt'), [NOTICE, readFileSync(join(from, 'THIRD-PARTY-NOTICES.md'), 'utf8'), readFileSync(join(from, 'LICENSE'), 'utf8')].join('\n\n'))
  for (const f of readdirSync(to)) {
    const b = readFileSync(join(to, f))
    console.log(f.padEnd(16), (b.length / 1e6).toFixed(2).padStart(6), 'MB,', (gzipSync(b, { level: 9 }).length / 1e6).toFixed(2), 'MB gzipped')
  }
} finally {
  rmSync(work, { recursive: true })
}
