import { chromium } from '/Users/yaseenmo/Developer/unlit-try/people-a/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1280, height: 800 } }), bad = []
p.on('pageerror', e => bad.push('error ' + e.message)); p.on('console', m => { if (m.type() === 'error') bad.push('console ' + m.text()) })
await p.goto('http://127.0.0.1:4170/', { waitUntil: 'load' }); await p.waitForTimeout(6000)
await p.screenshot({ path: process.argv[2] }); console.log(bad.length ? bad.slice(0, 8).join('\n') : 'no errors on the page'); await b.close()
