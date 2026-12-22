// open.mjs out.png : opens the whole game of my live copy like a player and looks whether it comes up
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
const b = await chromium.launch({ args: ['--use-angle=metal'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), bad = []
p.on('pageerror', e => bad.push(String(e.stack ?? e).slice(0, 500))); p.on('console', m => { if (m.type() === 'error') bad.push(m.text().slice(0, 300)) })
try { await p.goto('http://127.0.0.1:4194/' + (process.argv[3] ?? '')); await p.waitForTimeout(Number(process.argv[4] ?? 9000)); await p.screenshot({ path: process.argv[2] }); console.log('errors:', bad.length ? bad : 'none') } finally { await b.close() }
