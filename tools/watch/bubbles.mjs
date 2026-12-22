/**
 * Every sentence of every house, looked at while it's said: does its paper point right at the mouth, and does it cover anything? Says red.
 *
 *   node tools/watch/bubbles.mjs <out folder> [everything that tools/watch/houses.mjs takes: --island saltwick, --at 65-strings, --size 1366x768, --slip …]
 *   node tools/watch/bubbles.mjs <out folder> --read     only reads what an earlier run left there
 *
 * It plays the houses with tools/watch/houses.mjs --calm, takes a picture of every sentence (<out folder>/pictures), with tools/watch/bubbles.js looking over the player's shoulder, and writes <out folder>/bubbles.md.
 * Red: the tip is further than 8 cm from the middle of the mouth, or the paper lies on a face, a word, the code, a lamp, the lantern, the flame
 * or a key for longer than .4 s, or it's cut off, or its letters are smaller than 16 dots.
 */
import { spawnSync } from 'node:child_process'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), out = argv[0]
if (!argv.includes('--read')) spawnSync(process.execPath, [join(here, 'houses.mjs'), ...argv, '--calm', '--say', '--with', join(here, 'bubbles.js')], { stdio: 'inherit' })
/** how far the tip may be from the middle of the mouth, in metres. Glim is small and its mouth is in the middle of it */
const TIP = { owner: 0.08, glim: 0.13, moth: 0.5 }, LONG = 0.4
const rows = [], all = readdirSync(out).filter(f => f.endsWith('-heard.json')).flatMap(f => JSON.parse(readFileSync(join(out, f), 'utf8'))?.papers ?? [])
for (const p of all) {
  const red = [], where = p.light === null ? 'street' : `light ${p.light + 1}`
  if (p.tip > (TIP[p.who] ?? 0.1)) red.push(`the tip ends ${(p.tip * 100).toFixed(0)} cm from the mouth`)
  if (p.edge < 4) red.push(`only ${Math.round(p.edge)} dots to the edge of the screen`)
  if (p.letter < 16) red.push(`letters of ${p.letter} dots`)
  for (const [what, o] of Object.entries(p.on)) if (o.seconds > LONG && o.dots > 12) red.push(`covers ${o.dots} dots of ${what} for ${o.seconds.toFixed(1)} s`)
  for (const [what, o] of Object.entries(p.line)) if (o.seconds > LONG && !/^line/.test(what)) red.push(`its tail crosses ${what}`); else if (o.seconds > LONG && o.steps > 1) red.push(`its tail crosses ${what} of the code`)
  if (red.length) rows.push(`| ${p.house} | ${where} | ${p.who} | ${p.text.slice(0, 70).replace(/\|/g, '/')} | ${red.join(', ')} |`)
}
const tips = all.filter(p => p.tip).map(p => p.tip * 100).sort((a, b) => a - b), mid = q => tips.length ? tips[Math.min(tips.length - 1, Math.floor(tips.length * q))].toFixed(1) : '-'
const houses = new Set(all.map(p => p.house)).size, head = `${all.length} sentences in ${houses} houses. ${rows.length ? `RED: ${rows.length}` : 'All of them lie free and point at a mouth'}. Tip to mouth: half within ${mid(0.5)} cm, the worst ${mid(1)} cm.`
writeFileSync(join(out, 'bubbles.md'), [`# What people say, and where the paper lies`, '', head, '', ...(rows.length ? ['| house | where | who | says | what is wrong |', '|---|---|---|---|---|', ...rows] : [])].join('\n') + '\n')
console.log(head); for (const r of rows.slice(0, 40)) console.log(r)
process.exit(rows.length || !all.length ? 1 : 0)
