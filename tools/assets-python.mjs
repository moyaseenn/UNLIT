// Puts the Python runtime into public/assets/pyodide, ready for a page that has
// no server behind it. Run it once after npm install, or when pyodide changes:
//
//   node tools/assets-python.mjs
//
// Three files come out:
//   pyodide.asm.wasm    CPython itself, as shipped.
//   pyodide.asm.js      its JavaScript half. Shipped as an ES module, which a
//                       file:// page cannot import, so it becomes the body of a
//                       function: new Function(text)() gives { create, lock }.
//   python_stdlib.zip   the standard library. Shipped as source, which Python
//                       would compile again at every start (three quarters of
//                       the loading time). Here it is compiled once, without
//                       docstrings, and without the parts that need a terminal,
//                       a network or another process. Stored, not deflated: the
//                       packer gzips the whole file, which packs it tighter.
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { join } from 'node:path'
import { loadPyodide } from '../node_modules/pyodide/pyodide.mjs'

const root = new URL('..', import.meta.url).pathname
const from = join(root, 'node_modules/pyodide')
const to = join(root, 'public/assets/pyodide')

// Top-level names in the standard library that a lesson can never use.
const left_out = `
  _pyio antigravity bdb cProfile cmd compileall configparser ctypes doctest email filecmp
  fileinput ftplib gettext html http imaplib mailbox mimetypes modulefinder multiprocessing netrc
  nturl2path optparse pdb pickletools plistlib poplib profile pstats pty py_compile pyclbr
  quopri rlcompleter smtplib socketserver sqlite3 sre_compile sre_constants sre_parse stringprep
  tabnanny tarfile tkinter trace tracemalloc tty turtle wave webbrowser wsgiref xml xmlrpc zipapp
  __hello__ __phello__`.trim().split(/\s+/)
// Packages of which a few files are enough: the common text encodings, and what help() writes with.
const kept = {
  encodings: `__init__ aliases ascii charmap cp1252 cp437 idna latin_1 punycode raw_unicode_escape rot_13
    unicode_escape utf_16 utf_16_be utf_16_le utf_32 utf_32_be utf_32_le utf_8 utf_8_sig`.split(/\s+/),
  _pyrepl: ['__init__', 'pager'],
}

function replaceOnce(text, find, put) {
  if (text.split(find).length !== 2) throw new Error(`pyodide.asm.mjs has changed shape: expected one "${find}"`)
  return text.replace(find, () => put)
}

mkdirSync(to, { recursive: true })
copyFileSync(join(from, 'pyodide.asm.wasm'), join(to, 'pyodide.asm.wasm'))

const { info } = JSON.parse(readFileSync(join(from, 'pyodide-lock.json'), 'utf8'))
const lock = JSON.stringify({ info, packages: {} })
const glue = readFileSync(join(from, 'pyodide.asm.mjs'), 'utf8').replaceAll('import.meta.url', '"https://unlit.invalid/"')
writeFileSync(join(to, 'pyodide.asm.js'), '"use strict";\n' +
  replaceOnce(glue, 'export default _createPyodideModule', `return { create: _createPyodideModule, lock: ${lock} }`))

const py = await loadPyodide()
py.globals.set('left_out', py.toPy(left_out))
py.globals.set('kept', py.toPy(kept))
py.runPython(`
import importlib.util, marshal, struct, zipfile

shipped = zipfile.ZipFile('/lib/python314.zip')
header = importlib.util.MAGIC_NUMBER + struct.pack('<III', 0, 0, 0)

def wanted(name):
    top, _, rest = name.partition('/')
    if top.removesuffix('.py') in left_out or name.startswith(('importlib/metadata/', 'importlib/resources/')):
        return False
    return top not in kept or rest.removesuffix('.py') in kept[top]

with zipfile.ZipFile('/library.zip', 'w', zipfile.ZIP_STORED) as library:
    for name in sorted(shipped.namelist()):
        if name.endswith('/') or not wanted(name):
            continue
        data = shipped.read(name)
        if name.endswith('.py'):
            code = compile(data, '/lib/python314.zip/' + name, 'exec', dont_inherit=True, optimize=2)
            name, data = name + 'c', header + marshal.dumps(code)
        # A fixed date, so the same Pyodide always gives the same file.
        library.writestr(zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0)), data)
`)
writeFileSync(join(to, 'python_stdlib.zip'), py.FS.readFile('/library.zip'))

for (const name of ['pyodide.asm.wasm', 'pyodide.asm.js', 'python_stdlib.zip']) {
  const path = join(to, name)
  const packed = gzipSync(readFileSync(path), { level: 9 }).length
  console.log(name.padEnd(20), (statSync(path).size / 1e6).toFixed(2) + ' MB, gzipped', (packed / 1e6).toFixed(2) + ' MB')
}
