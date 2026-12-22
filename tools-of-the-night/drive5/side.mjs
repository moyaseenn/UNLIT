// side door into my own driver when its queue is stuck: node side.mjs "js with S"
const js = process.argv[2]
const list = await (await fetch('http://127.0.0.1:9229/json')).json()
const ws = new WebSocket(list[0].webSocketDebuggerUrl)
let id = 0; const wait = new Map()
ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id) } }
await new Promise(r => ws.onopen = r)
const send = (method, params = {}) => new Promise(r => { const n = ++id; wait.set(n, r); ws.send(JSON.stringify({ id: n, method, params })) })
await send('Runtime.enable')
let has = await send('Runtime.evaluate', { expression: 'typeof globalThis.S' })
if (has.result.result.value !== 'object') {
  const p = await send('Runtime.evaluate', { expression: 'Object.prototype' })
  const q = await send('Runtime.queryObjects', { prototypeObjectId: p.result.result.objectId })
  const f = await send('Runtime.callFunctionOn', { objectId: q.result.objects.objectId, functionDeclaration: `function () { for (const o of this) { try { if (o && o.laps && o.laps.A && o.browser && o.HOME) { globalThis.S = o; return 'found' } } catch {} } return 'not found' }`, returnByValue: true })
  console.log(f.result.result.value)
}
const r = await send('Runtime.evaluate', { expression: `(async () => { ${js} })()`, awaitPromise: true, returnByValue: true })
console.log(JSON.stringify(r.result.result?.value ?? r.result.exceptionDetails ?? r).slice(0, 1500))
ws.close()
