/**
 * Prints puzzles the way a player would meet them, to be read by a person.
 *
 *   node tools/puzzles/read.ts 60 moth        60 puzzles picked with the seed "moth"
 *   node tools/puzzles/read.ts 65-loops       every puzzle of one lesson
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { seeded, TRACKS, unpack, type PackedTrack, type Puzzle } from '../../src/play/puzzles.ts'

const folder = join(import.meta.dirname, '../../src/content/puzzles')
const all = TRACKS.flatMap(t => unpack(JSON.parse(readFileSync(join(folder, `${t}.json`), 'utf8')) as PackedTrack))
const indent = (s: string, by = '    ') => s.split('\n').map(l => by + l).join('\n')

export function show(p: Puzzle): string {
  const head = `--- ${p.id} ${p.kind} level ${p.level} ${p.secs}s`
  const given = p.given ? indent(p.given, '  * ') + '\n' : ''
  switch (p.kind) {
    case 'guess':
    case 'step': {
      const ask = p.kind === 'guess' ? 'What will it say?' : `Line ${p.line} has run ${p.nth} time${p.nth > 1 ? 's' : ''}. What is in ${p.name}?`
      const code = p.code.split('\n').map((l, i) => `${String(i + 1).padStart(3)} ${l}`).join('\n')
      const call = p.check.call ? `\n  > ${p.check.call}` : ''
      return `${head}\n${given}${code}${call}\n  ${ask}\n${p.options.map((o, i) => `  ${i === p.right ? '(*)' : '( )'} ${JSON.stringify(o.text)}  ${o.why}`).join('\n')}`
    }
    case 'mend':
      return `${head}\n  ${p.job}\n${given}${indent(p.parts.join('[____]'))}\n${p.holes.map(h => `  fits ${JSON.stringify(h.fit)}, not ${h.near.map(n => JSON.stringify(n)).join(' ')}`).join('\n')}`
    case 'order':
      return `${head}\n  ${p.job}\n${given}${indent(p.lines.join('\n'))}\n  answer ${p.answer.join(' ')}, extra ${p.extra ?? 'none'}, ${p.ways} ways`
    case 'hunt':
      return `${head}\n  ${p.job}\n${given}${p.code.split('\n').map((l, i) => `${String(i + 1).padStart(3)} ${l}`).join('\n')}\n  line ${p.line}: ${p.fix.trim()}   (${p.moth}) ${p.slip}`
  }
}

const [what = '60', seed = 'moth'] = process.argv.slice(2)
if (/^\d+$/.test(what)) {
  const rng = seeded(seed)
  const pool = [...all]
  for (let i = 0; i < Number(what) && pool.length; i++) console.log(show(pool.splice(Math.floor(rng() * pool.length), 1)[0]!) + '\n')
} else {
  for (const p of all.filter(q => q.lesson === what || q.id.startsWith(what))) console.log(show(p) + '\n')
}
