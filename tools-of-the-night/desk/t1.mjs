import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch(); const p = await b.newPage()
p.on('console', m => console.log(m.type(), m.text().slice(0, 300)))
await p.goto('http://127.0.0.1:4176/dev/java-lab.html'); await p.waitForFunction(() => window.java, null, { timeout: 30000 })
const show = async (mode, code, check) => { const r = await p.evaluate(([m, c, k]) => window.java.demo(m, c, k), [mode, code, check ?? {}]); console.log('---', JSON.stringify(r.out), r.error ?? ''); for (const e of r.trace) console.log(JSON.stringify(e)) }
await show('body', 'int each = 5;\nSystem.out.println(total / each);\nString s = "Ada";\nchar c = s.charAt(0);\nint[] a = {3, 4};\na[0] = 9;\nScanner belt = new Scanner("5 2");\nint x = belt.nextInt();\nboolean on = x > 2;\nif (on) {\n    System.out.println("yes");\n}', { setup: 'int total = 17;' })
await show('body', 'class Tram {\n    private int stops = 0;\n    void go() {\n        stops = stops + 1;\n    }\n}\nTram red = new Tram();\nred.go();\nSystem.out.println(red.stops);')
await b.close()
