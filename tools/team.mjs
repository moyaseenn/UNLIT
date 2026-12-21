// Adds one line to docs/TEAM.md, so that many people can write in it at once.
//   node tools/team.mjs "who" doing|done|learned|help|careful "what"
//   node tools/team.mjs            prints the note
//   node tools/team.mjs --log 30   prints the newest lines
import { appendFileSync, readFileSync } from 'node:fs'
const file = '/Users/yaseenmo/Developer/unlit/docs/TEAM.md'
const [who, kind, ...rest] = process.argv.slice(2)
const kinds = ['doing', 'done', 'learned', 'help', 'careful']
if (!who) console.log(readFileSync(file, 'utf8'))
else if (who === '--log') console.log(readFileSync(file, 'utf8').split('## The log')[1].trim().split('\n').slice(-Number(kind ?? 30)).join('\n'))
else {
  const what = rest.join(' ').replace(/\s+/g, ' ').trim()
  if (!kinds.includes(kind) || !what) { console.error(`node tools/team.mjs "who" ${kinds.join('|')} "what"`); process.exit(1) }
  if (what.length > 420) { console.error(`One or two lines, please: ${what.length} letters, 420 at most.`); process.exit(1) }
  const now = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  appendFileSync(file, `- ${now} **${who}** ${kind}: ${what}\n`)
  console.log('written')
}
