import { loadPyodide } from '/Users/yaseenmo/Developer/unlit/node_modules/pyodide/pyodide.mjs'
const py = await loadPyodide()
globalThis.keys=[]; setTimeout(()=>keys.push('Left'),60)
globalThis.frame=()=>new Promise(r=>setTimeout(r,16))
await py.runPythonAsync(`
from pyodide.ffi import run_sync, can_run_sync
import js, time, sys
print(sys.version, can_run_sync())
def show(): run_sync(js.frame())
x=0; seen=[]; t=time.time()
while x<30:
    x+=1
    show()
    while js.keys.length: seen.append(js.keys.pop())
print(x, seen, round(time.time()-t,2))
class A:
    def step(self): show()
sorted([1], key=lambda k: A().step() or 0)
print('through a callback ok')
`)
