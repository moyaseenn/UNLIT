// The front page as GitHub shows it, near enough: node preview.mjs <out prefix> [light dark phone phonedark]
import { chromium } from '/Users/yaseenmo/Developer/unlit/node_modules/playwright/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const dir = '/Users/yaseenmo/Developer/unlit-try/live/page/', [out, ...which] = process.argv.slice(2)
const inline = s => s.replace(/`([^`]+)`/g, (_, c) => `<code>${c.replaceAll('<', '&lt;')}</code>`).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\[([^\]]*(?:<code>[^<]*<\/code>)?[^\]]*)\]\(([^)]+)\)/g, '<a href="$2">$1</a>')
const lines = readFileSync(dir + 'README.md', 'utf8').split('\n'); let html = '', i = 0
while (i < lines.length) {
  const l = lines[i]
  if (!l.trim()) { i++; continue }
  if (/^\s*<(?!kbd|b>|sub|a )/.test(l)) { while (i < lines.length && lines[i].trim()) html += lines[i++] + '\n'; continue } // a block of html goes on to the next empty line
  if (l.startsWith('|')) { const rows = []; while (lines[i]?.startsWith('|')) rows.push(lines[i++].split('|').slice(1, -1).map(c => c.trim())); const al = rows[1].map(c => (c.startsWith(':') && c.endsWith(':') ? 'center' : 'left')); html += '<table><thead><tr>' + rows[0].map((c, k) => `<th align="${al[k]}">${inline(c)}</th>`).join('') + '</tr></thead><tbody>' + rows.slice(2).map(r => '<tr>' + r.map((c, k) => `<td align="${al[k]}">${inline(c)}</td>`).join('') + '</tr>').join('') + '</tbody></table>\n'; continue }
  if (/^\d+\. /.test(l)) { html += '<ol>'; while (/^\d+\. /.test(lines[i] ?? '')) html += `<li>${inline(lines[i++].replace(/^\d+\. /, ''))}</li>`; html += '</ol>\n'; continue }
  if (/^- /.test(l)) { html += '<ul>'; while (/^- /.test(lines[i] ?? '')) html += `<li>${inline(lines[i++].slice(2))}</li>`; html += '</ul>\n'; continue }
  const h = /^(#+) (.*)/.exec(l); if (h) { html += `<h${h[1].length}>${inline(h[2])}</h${h[1].length}>\n`; i++; continue }
  const p = []; while (i < lines.length && lines[i].trim() && !/^\s*<(?!kbd|b>|sub|a )/.test(lines[i])) p.push(lines[i++]); html += `<p>${inline(p.join('\n'))}</p>\n`
}
const css = `body{margin:0;background:var(--bg);color:var(--fg)}.markdown-body{font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;word-wrap:break-word;margin:0 auto;box-sizing:border-box}
.markdown-body>*:first-child{margin-top:0!important}p,blockquote,ul,ol,dl,table,pre,details{margin-top:0;margin-bottom:16px}h1,h2,h3{margin-top:24px;margin-bottom:16px;font-weight:600;line-height:1.25}h2{font-size:1.5em;padding-bottom:.3em;border-bottom:1px solid var(--line)}h3{font-size:1.25em}h1{font-size:2em;padding-bottom:.3em;border-bottom:1px solid var(--line)}
a{color:var(--link);text-decoration:underline;text-underline-offset:.2rem}img{max-width:100%;box-sizing:content-box;border-style:none}table{display:block;width:max-content;max-width:100%;overflow:auto;border-spacing:0;border-collapse:collapse}td,th{padding:6px 13px;border:1px solid var(--cell)}th{font-weight:600}tr{background:var(--bg);border-top:1px solid var(--line)}tr:nth-child(2n){background:var(--two)}
code{padding:.2em .4em;font-size:85%;background:var(--code);border-radius:6px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace}ul,ol{padding-left:2em}li+li{margin-top:.25em}kbd{display:inline-block;padding:4px 5px;font:11px/10px ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--fg);vertical-align:middle;background:var(--two);border:1px solid var(--cell);border-bottom-color:var(--cell);border-radius:6px;box-shadow:inset 0 -1px 0 var(--cell)}sub{font-size:75%;line-height:0;position:relative;vertical-align:baseline;bottom:-.25em}summary{cursor:pointer}`
const light = '--bg:#fff;--fg:#1f2328;--link:#0969da;--line:#d1d9e0b3;--cell:#d1d9e0;--two:#f6f8fa;--code:#818b981f', dark = '--bg:#0d1117;--fg:#f0f6fc;--link:#4493f8;--line:#3d444db3;--cell:#3d444d;--two:#151b23;--code:#656c7633'
const b = await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] })
for (const w of which.length ? which : ['light']) {
  const phone = w.startsWith('phone'), night = w.endsWith('dark'), f = `${dir}.cache-preview-${w}.html`
  writeFileSync(f, `<!doctype html><meta charset="utf-8"><base href="file://${dir}"><style>:root{${night ? dark : light}}${css}.markdown-body{width:${phone ? 390 : 838}px;padding:${phone ? '16px' : '0'};margin-top:${phone ? 0 : 32}px;margin-bottom:32px}</style><body><article class="markdown-body">${process.env.OPEN ? html.replaceAll('<details>', '<details open>') : html}</article>`)
  const p = await (await b.newContext({ viewport: { width: phone ? 390 : 1012, height: 900 }, deviceScaleFactor: +(process.env.DPR ?? (phone ? 2 : 1.5)) })).newPage(); await p.goto('file://' + f, { waitUntil: 'load' }); await p.waitForTimeout(600)
  const bad = await p.evaluate(() => [[...document.images].filter(i => !i.naturalWidth).map(i => i.src), document.documentElement.scrollWidth, document.documentElement.scrollHeight]); console.log(w, JSON.stringify(bad)); await p.screenshot({ path: `${out}-${w}.png`, fullPage: true })
}
await b.close()
