/**
 * What a task asks for beyond the right answer.
 *
 * A whole Main.java has to be a program at all: no package line, a public class Main and
 * a main method in it. Some of those tasks then ask for a way of working (Task.form), and
 * two tasks about classes ask for a call that no answer can prove (Task.memberRule).
 *
 * A form is read from the classes javac made, because there every name is already
 * resolved: a method called readLine is only the real one if BufferedReader declares it.
 * Only code that main can reach counts. A member rule is tried out: the class the task
 * provides is swapped for one that writes down who calls it.
 */
import type { SyntaxNode } from '@lezer/common'
import { ACC, bootstraps, OP, readClass, readCode, Reader, sizeAt, type ClassFile, type Code, type Member, type Ref } from './classfile.ts'
import { children, IMPORTS, liner, parse, shapeOf, tidy, type Body, type Program } from './source.ts'

/** What is missing, in words for the player, and the line to look at. */
export interface Missing {
  message: string
  line?: number
}

/** The name a class or method is declared with. */
const named = (n: SyntaxNode, text: string): string => {
  const name = n.getChild('Definition')
  return name ? text.slice(name.from, name.to) : ''
}
const MAIN_DESC = '([Ljava/lang/String;)V'

// ---- a whole program

/** A file that names a package lives in a folder, and this one does not. Said before anything else javac may say. */
export function packageLine(code: string): Missing | null {
  const text = tidy(code)
  const line = parse(text).getChild('PackageDeclaration')
  return line && { message: 'Leave out the package line.', line: liner(text)(line.from) }
}

/** Where the class Main and its main method start, 0 for one that is not there. */
function mainLines(text: string): { cls: number; method: number } {
  const line = liner(text)
  const cls = parse(text).getChildren('ClassDeclaration').find(c => named(c, text) === 'Main')
  const method = cls?.getChild('ClassBody')?.getChildren('MethodDeclaration').findLast(m => named(m, text) === 'main')
  return { cls: cls ? line(cls.from) : 0, method: method ? line(method.from) : 0 }
}

/** What keeps a program that compiles from being started. */
export function cannotStart(classes: Map<string, Uint8Array>, text: string): Missing | null {
  const bytes = classes.get('Main.class')
  const main = bytes && readClass(bytes)
  const isClass = main && !(main.access & (ACC.interface | ACC.enum)) && main.parent !== 'java/lang/Record'
  if (!isClass || !(main.access & ACC.public)) return { message: 'Declare public class Main in Main.java.', line: 1 }
  const wanted = ACC.public | ACC.static
  if (main.methods.some(m => m.name === 'main' && m.desc === MAIN_DESC && (m.access & wanted) === wanted)) return null
  const at = mainLines(text)
  return { message: 'Declare public static void main(String[] args) in Main.', line: at.method || at.cls }
}

// ---- a way of working

/** A name between the brackets of `try (…)`. */
interface Resource {
  name: string
  line: number
}

function resources(text: string): Resource[] {
  const line = liner(text)
  const all: Resource[] = []
  const walk = (n: SyntaxNode) => {
    if (n.name === 'Resource') {
      // `try (in)` names a variable, `try (var in = …)` makes one.
      const name = n.getChild('Definition') ?? (n.firstChild?.name === 'FieldAccess' ? n.firstChild.lastChild : n.firstChild)
      if (name) all.push({ name: text.slice(name.from, name.to), line: line(n.from) })
    }
    children(n).forEach(walk)
  }
  walk(parse(text))
  return all
}

/** Follows the calls from main through the player's own classes and notes what it meets. */
class Journey {
  /** top-level classes an object was made of */
  readonly objects = new Set<string>()
  /** classes with a private field that was used, and with a method that was called on an object */
  readonly fields = new Set<string>()
  readonly calls = new Set<string>()
  reads = false
  writes = false
  closesReader = false
  closesWriter = false

  private readonly classes: Map<string, ClassFile>
  private readonly bodies: Body[]
  private readonly resources: Resource[]
  private readonly text: string
  private readonly been = new Set<Member>()
  private readonly ahead: { c: ClassFile; m: Member }[] = []

  constructor(classes: Map<string, Uint8Array>, text: string) {
    this.classes = new Map([...classes.values()].map(readClass).map(c => [c.name, c]))
    this.bodies = shapeOf(text)
    this.resources = resources(text)
    this.text = text
    this.follow('Main', m => m.name === 'main' && m.desc === MAIN_DESC)
    for (let next = this.ahead.pop(); next; next = this.ahead.pop()) this.visit(next.c, next.m)
  }

  /** The class that declares a member: `owner` itself or one above it. */
  private home(owner: string, list: 'fields' | 'methods', is: (m: Member) => boolean): { c: ClassFile; m: Member } | null {
    const c = this.classes.get(owner)
    if (!c) return null
    const m = c[list].find(is)
    if (m) return { c, m }
    for (const above of [c.parent, ...c.interfaces]) {
      const found = this.home(above, list, is)
      if (found) return found
    }
    return null
  }

  private follow(owner: string, is: (m: Member) => boolean): ClassFile | null {
    const found = this.home(owner, 'methods', is)
    if (found && !this.been.has(found.m)) {
      this.been.add(found.m)
      this.ahead.push(found)
    }
    return found && found.c
  }

  /** The lines of a method that the player wrote as such. The rest of a class file is javac's own work. */
  private written(c: ClassFile, m: Member, code: Code): (line: number) => boolean {
    // All of an anonymous or local class stands inside the method that makes it.
    if (/\$\d/.test(c.name) || m.name.startsWith('lambda$')) return () => true
    const isNew = m.name === '<init>'
    const name = isNew ? c.name.slice(c.name.lastIndexOf('$') + 1) : m.name
    const last = code.lines.at(-1)?.line ?? 0
    const here = this.bodies.filter(b => b.kind === (isNew ? 'new' : 'method') && b.name === name && b.from <= last && last <= b.to)
    return line => here.some(b => b.from <= line && line <= b.to)
  }

  private visit(c: ClassFile, m: Member): void {
    const code = readCode(m, c.pool)
    if (!code) return
    const written = this.written(c, m, code)
    const lambdas = bootstraps(c)
    const b = code.bytes
    let entry = 0
    for (let pc = 0; pc < b.length; pc += sizeAt(b, pc)) {
      while ((code.lines[entry + 1]?.pc ?? Infinity) <= pc) entry++
      if (!written(code.lines[entry]?.line ?? 0)) continue
      const op = b[pc] ?? 0
      const ix = new Reader(b, pc + 1)
      if (op === OP.new) this.made(c.pool.name(ix.u2()))
      else if (op === OP.getfield || op === OP.putfield) {
        const f = c.pool.ref(ix.u2())
        const found = this.home(f.owner, 'fields', x => x.name === f.name)
        if (found && found.m.access & ACC.private) this.fields.add(found.c.name)
      } else if (op >= OP.invokevirtual && op <= OP.invokeinterface) this.called(c.pool.ref(ix.u2()), op !== OP.invokestatic)
      else if (op === OP.invokedynamic) {
        for (const given of lambdas[c.pool.bootstrap(ix.u2())] ?? []) {
          const body = c.pool.handle(given)
          if (body?.name.startsWith('lambda$')) this.follow(body.owner, x => x.name === body.name)
        }
      }
    }
    for (const r of this.resources) {
      if (!code.lines.some(l => l.line === r.line)) continue
      const types = [...code.locals.filter(l => l.name === r.name), ...c.fields.filter(f => f.name === r.name)].map(v => v.desc)
      this.closesReader ||= types.includes('Ljava/io/BufferedReader;')
      this.closesWriter ||= types.includes('Ljava/io/StringWriter;')
    }
  }

  private made(name: string): void {
    const c = this.classes.get(name)
    if (!c) return
    if (/\$\d/.test(name)) for (const m of c.methods) this.follow(name, x => x === m)
    if (name === 'Main' || name.includes('$')) return
    this.objects.add(name)
    // javac writes the value of `private final int rate = 5` wherever rate is used, so its use leaves no trace.
    const used = (field: string) => (this.text.match(new RegExp(`\\b${field.replace(/\$/g, '\\$')}\\b`, 'g')) ?? []).length > 1
    if (c.fields.some(f => f.access & ACC.private && !(f.access & ACC.static) && f.attrs.some(a => a.name === 'ConstantValue') && used(f.name))) this.fields.add(name)
  }

  private called(f: Ref, onObject: boolean): void {
    const home = this.follow(f.owner, m => m.name === f.name && m.desc === f.desc)
    if (!onObject || f.name === '<init>') return
    if (home) this.calls.add(home.name)
    if (f.owner === 'java/io/BufferedReader' && f.name === 'readLine') this.reads = true
    // write(char[]) belongs to Writer, not to StringWriter.
    if (f.owner === 'java/io/StringWriter' && f.name === 'write' && f.desc !== '([C)V') this.writes = true
  }
}

/** What a right answer lacks of the way of working the task is about, or null. */
export function formRule(form: string | undefined, classes: Map<string, Uint8Array>, text: string): Missing | null {
  if (!form || form === 'none') return null
  const j = new Journey(classes, text)
  const stateful = [...j.objects].filter(c => j.fields.has(c))
  const both = form === 'streams' || form === 'managed'
  const message =
    form === 'driver' && !stateful.length
      ? 'The output matches. Create an object of a second top-level class and give it a private field to hold its own state.'
      : form === 'driver' && !stateful.some(c => j.calls.has(c))
        ? 'The output matches. Call an instance method on the object you made so it can work with its own state.'
        : (form === 'reader' || both) && !j.reads
          ? 'The output matches. Read a line with readLine() on a BufferedReader for this task.'
          : (form === 'writer' || both) && !j.writes
            ? 'The output matches. Build the text with a call to write() on a StringWriter for this task.'
            : form === 'managed' && !(j.closesReader && j.closesWriter)
              ? 'The output matches. Put both the reader and the writer in try-with-resources so Java closes both when the block ends.'
              : ''
  return message ? { message, line: mainLines(text).method } : null
}

// ---- a call no answer can prove

interface Probe {
  /** the class the task provides, in its first and its second story */
  provided: string[]
  /** the player's method the words are about, and the class it is in */
  method: string
  within?: string
  /** a stand-in for the provided class, inside or beside the player's class */
  inside?: (name: string) => string
  beside?: (name: string) => string
  /** ends in an error when the rule is not met */
  test: (name: string) => string
  message: string
}

const PROBES: Record<string, Probe> = {
  // Watches the parent's method on this very object. A second Courier, an ignored result
  // and a copied rate all give the right answer, and all fail here.
  parent: {
    provided: ['Courier', 'CourierNext'],
    method: 'cost',
    within: 'Express',
    inside: P => `static class ${P} { private int unit = 5, billed = -1; int cost(int boxes) { billed = boxes; return unit * boxes; } }`,
    test: P => `${P} c = new Express(); if (c.cost(6) != 33 || c.billed != 6) throw new Error(); c.unit = 7; if (c.cost(4) != 31 || c.billed != 4) throw new Error();`,
    message: 'Your result matches at this rate. Call super.cost on this object and add 3 to its result. The rate can change.',
  },
  // A record of its own file, so to say: outside of the player's class its private fields
  // are out of reach, and its two methods tell that they were called.
  accessors: {
    provided: ['Beacon', 'BeaconNext'],
    method: 'save',
    beside: P =>
      `record ${P}(String id, int power) { private static boolean named, powered; public String id() { named = true; return id; }` +
      ` public int power() { powered = true; return power; } static boolean both() { return named && powered; } }`,
    test: P => `if (!"Oak 4,19".equals(save(new ${P}("Oak 4", 19))) || !${P}.both()) throw new Error();`,
    message: 'The text matches. Read the record through id() and power(). Direct access to its private fields fails outside the enclosing class.',
  },
}

/** A program that ends in an error, or does not compile, when the rule is not met. */
export interface MemberProbe {
  /** null when the player's code lacks the class to swap */
  program: Program | null
  missing: Missing
}

export function memberProbe(rule: string | undefined, source: string): MemberProbe | null {
  const probe = rule ? PROBES[rule] : undefined
  if (!probe) return null
  const code = tidy(source)
  const open = 'class Solution {\n'
  const text = open + code + '\n}'
  const own = parse(text).getChild('ClassDeclaration')?.getChild('ClassBody')
  const find = (body: SyntaxNode | null | undefined, name: string) => children(body ?? parse('')).findLast(n => named(n, text) === name)
  const provided = probe.provided.map(name => ({ name, at: find(own, name) })).find(p => p.at)

  const holder = probe.within ? find(own, probe.within)?.getChild('ClassBody') : own
  const method = find(holder, probe.method)
  const first = method?.getChild('Block')?.firstChild?.nextSibling
  const at = first && first.name !== '}' ? first : method
  const missing = { message: probe.message, ...(at ? { line: liner(text)(at.from) - 1 } : {}) }
  if (!provided?.at) return { program: null, missing }

  const P = provided.name
  const rest = code.slice(0, provided.at.from - open.length) + code.slice(provided.at.to - open.length)
  return {
    missing,
    program: {
      path: 'Solution.java',
      text: `${IMPORTS}public class Solution {\n${rest}\n${probe.inside?.(P) ?? ''}\nstatic void unlit$0(String[] args) throws Exception { ${probe.test(P)} }\n}\n${probe.beside?.(P) ?? ''}\n`,
      line: () => 0,
      starts: [{ owner: 'Solution', name: 'unlit$0', desc: MAIN_DESC }],
    },
  }
}
