/**
 * Measures the sound of the game: three hundred recordings are too many to
 * check by ear, and a machine never gets used to a fault.
 *
 *   node tests/audio/measure.ts effects [island ...]        every effect against how loud it is meant to be. ONLY=key,step: just those
 *   node tests/audio/measure.ts scenes [seconds] [filter]   every scene on every island at three lights
 *   node tests/audio/measure.ts stay [minutes]              what it costs, and what a long night leaves in memory
 *   node tests/audio/measure.ts log <heard.json>            what the real game asked for while somebody played (tools/watch/ears.js), played again: how loud each part of it was
 *
 * Recordings land in .cache/sound, each with a picture of itself: its outline
 * above, and below that its pitches from left to right.
 */
import { execFile } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { promisify } from 'node:util'
import type { EffectName, EffectOptions, MusicOptions, Scene } from '../../src/audio'
import type { Cue } from './bench.ts'
import { Ear, health, type Wave } from './ear.ts'
import { islands } from './places.ts'
import { cache, load, loudness, open, wav } from './rig.ts'

const run = promisify(execFile)
const [task = 'effects', ...rest] = process.argv.slice(2)
const faults: string[] = []

/** How loud each effect should be in its loudest 400 ms, in LUFS, against music at -23, and a few ways of playing it. */
const effects: Record<EffectName, readonly [goal: number, ...ways: EffectOptions[]]> = {
  key: [-40, { key: 'a' }, { key: 'g' }, { key: 'p' }], space: [-40, {}], enter: [-36, {}], erase: [-41, {}],
  run: [-26, {}], hop: [-29, { step: 1 }, { step: 4 }, { step: 8, depth: 1 }], call: [-29, { depth: 1 }], back: [-29, { depth: 1 }],
  hang: [-29, { n: 0 }, { n: 3 }], read: [-35, { n: 2 }], make: [-34, {}], test: [-31, { yes: true }, { yes: false }],
  say: [-28, {}], letter: [-31, { n: 0 }, { n: 4 }], stop: [-26, {}], shutter: [-25, { yes: true, n: 1, of: 4 }, { yes: true, n: 3, of: 4 }, { yes: false }],
  lamp: [-25, { n: 0, of: 5 }, { n: 2, of: 5 }, { n: 4, of: 5 }, { n: 9 }], solid: [-25, { n: 1 }, { n: 5 }], fade: [-28, {}],
  floor: [-19.5, { n: 0 }, { n: 2 }], beacon: [-13.5, {}], gold: [-19, {}], miss: [-27, {}], flash: [-26, {}], thread: [-28, {}],
  hatch: [-25, {}], catch: [-22, {}], mend: [-23, {}], throw: [-26, {}], drink: [-28, {}], burst: [-20, {}], wing: [-17.5, {}], roar: [-15, {}], beam: [-17, {}], eye: [-20, { n: 0 }, { n: 3 }],
  step: [-37, { ground: 'stone' }, { ground: 'plank' }, { ground: 'tile' }, { ground: 'metal' }, { ground: 'pane' }, { ground: 'cloth' }, { ground: 'stone', speed: 1.4 }],
  jump: [-32, {}], land: [-28, { force: 0.5 }], fall: [-25, {}], bounce: [-25, {}], swing: [-28, {}], ember: [-27, { n: 0 }, { n: 5 }], ladder: [-35, { n: 2 }],
  door: [-27, {}], lift: [-29, {}], tram: [-26, {}], ferry: [-22, {}],
  uiMove: [-36, { n: 2 }], uiPick: [-31, {}], uiBack: [-33, {}], dial: [-32, { n: 4 }], page: [-31, {}], tick: [-34, {}], wave: [-27, {}],
  win: [-17, {}], lose: [-21, {}], bell: [-25, { hour: 1 }, { hour: 3 }], purr: [-34, {}], note: [-28, { n: 1 }, { n: 8 }, { n: 15 }],
  talk: [-37, { size: 0.1, n: 0 }, { size: 0.5, n: 1 }, { size: 1, n: 2 }, { size: 0.5, n: 4, of: 5 }], lantern: [-41, { force: 0.2 }, { force: 0.9 }],
  stick: [-35, { ground: 'stone' }, { ground: 'plank' }, {}], grab: [-37, {}], peg: [-34, {}], set: [-33, {}], link: [-35, {}], tooth: [-35, {}], dock: [-29, {}],
  flit: [-28, {}], alight: [-30, {}], home: [-30, {}], kindle: [-25, {}], flap: [-37, {}], cry: [-33, {}], moth: [-38, {}], slap: [-33, { force: 0.2 }, { force: 0.9 }],
  creak: [-38, { size: 0.5, force: 0.2 }, { size: 0.5, force: 0.9 }, { size: 1, force: 0.2 }, { size: 1, force: 0.9 }],
}
/**
 * Seconds until the next one, for those that ring longer than the rest. Deepwick lies in a valley
 * and Starwick on a mountain: a wing beat takes six seconds to die away there, 12 dB a second and
 * without a step. Cut off sooner, the room of one sound looks like a hard edge on the next.
 */
const long: Partial<Record<EffectName, number>> = { thread: 5, wing: 7, lamp: 4.5, note: 4.5, beacon: 9, roar: 8, bell: 10, tram: 9, lift: 7, ferry: 9, win: 7, lose: 8, gold: 6, floor: 6, eye: 5, beam: 6, purr: 6, cry: 5, kindle: 4.5, home: 4.5, flit: 4.5, alight: 4.5 }

/** Plays a night again that somebody really played, whole, and once more with only the music and only the effects, and says how loud it was between one change of the music and the next. */
async function measureLog(from: string): Promise<void> {
  const { cues: raw } = JSON.parse(readFileSync(from, 'utf8')) as { cues: Cue[] }, start = raw[0]!.at - 0.3
  const cues = raw.map(c => ({ ...c, at: c.at - start })) as Cue[], seconds = Math.ceil(cues[cues.length - 1]!.at + 4), name = basename(from).replace(/-heard\.json$/, '')
  const rig = await open(), files: Record<string, string> = {}
  for (const only of ['all', 'music', 'effects'] as const) { await rig.record(`log/${name}-${only}.wav`, only === 'all' ? cues : [{ at: 0, only }, ...cues], seconds, 3); files[only] = join(cache, `log/${name}-${only}.wav`) }
  await rig.close()
  const waves = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, load(f)])), all = await loudness(files.all!)
  console.log(`${seconds} s, ${all.whole.toFixed(1)} LUFS, loudest 400 ms ${all.moment.toFixed(1)}, true peak ${all.peak.toFixed(1)} dB, soft to loud ${all.range.toFixed(1)}\n\nfrom     to       music asked for          all     music   effects   (LUFS)`)
  const turns = cues.filter(c => 'music' in c && c.music).map(c => ({ at: c.at, what: `${(c as { music: string }).music} ${JSON.stringify((c as { options?: object }).options ?? {}).replace(/["{}]/g, '')}` })).filter((q, i, l) => !l[i + 1] || l[i + 1]!.at - q.at > 1)
  turns.forEach((q, i) => {
    const a = q.at, b = turns[i + 1]?.at ?? seconds, part = (k: string): string => { const w = waves[k]!, cut = (x: Float32Array): Float32Array => x.subarray(Math.round(a * w.rate), Math.round(b * w.rate)); return new Ear([cut(w.left), cut(w.right)], w.rate).whole().toFixed(1).padStart(8) }
    console.log(`${a.toFixed(1).padStart(6)} ${b.toFixed(1).padStart(8)}  ${q.what.slice(0, 30).padEnd(32)}${part('all')}${part('music')}${part('effects')}`)
  })
  await draw(files.all!, seconds)
}

/** An outline and a spectrogram in one picture. */
async function draw(file: string, seconds: number): Promise<void> {
  const wide = Math.round(Math.min(1500, Math.max(360, seconds * 60)))
  const picture = join(cache, 'pictures', file.slice(cache.length + 1).replace(/\.wav$/, '.png'))
  mkdirSync(dirname(picture), { recursive: true })
  const graph = `[0:a]aformat=channel_layouts=mono,asplit[a][b];[a]showwavespic=s=${wide}x70:filter=peak:scale=sqrt:colors=0xffb454,format=rgb24[w];`
    + `[b]showspectrumpic=s=${wide}x300:legend=0:scale=log:stop=10000:drange=75:limit=-20:color=magma,format=rgb24[s];[w][s]vstack`
  await run('ffmpeg', ['-v', 'error', '-y', '-i', file, '-filter_complex', graph, picture])
}

async function measureEffects(places: readonly (typeof islands)[number][]): Promise<void> {
  const rig = await open()
  for (const island of places) {
    let at = 1.5
    const list = (Object.keys(effects) as EffectName[]).filter(play => !process.env.ONLY || process.env.ONLY.split(',').includes(play)).flatMap(play => {
      const [, ...ways] = effects[play]
      return ways.map(options => {
        const from = at
        at += long[play] ?? 3.5
        return { at: from, until: at, play, options }
      })
    })
    const file = join(cache, `effects/${island}.wav`)
    await rig.record(`effects/${island}.wav`, [
      { at: 0, music: 'street', options: { island, lit: 0.5 } }, { at: 0, only: 'effects' }, ...list.map(({ at, play, options }) => ({ at, play, options })),
    ], at + 1)
    const all = load(file)
    const ear = new Ear([all.left, all.right])
    const loud = new Map<EffectName, number[]>()
    for (const [i, { at, until, play, options }] of list.entries()) {
      // Two hundredths of a second before it starts and just before the next one, both should be silent.
      const piece = slice(all, at - 0.02, until - 0.04)
      const h = health(piece)
      const name = `effects/${island}/${String(i).padStart(2, '0')}-${play}${Object.values(options).map(v => `-${v}`).join('')}.wav`
      wav(join(cache, name), piece)
      await draw(join(cache, name), until - at)
      loud.set(play, [...(loud.get(play) ?? []), ear.moment(at, until)])
      const wrong = [h.broken && 'broken', h.top > 0.97 && `peak ${h.top.toFixed(2)}`, h.dc > 5e-4 && `pushed to one side by ${h.dc.toExponential(1)}`, h.first > 1e-3 && `starts at ${h.first.toExponential(1)}`, h.last > 2e-3 && `ends at ${h.last.toExponential(1)}`, clicking(h.clicks)].filter(Boolean)
      if (wrong.length) faults.push(`${name}: ${wrong.join(', ')}`)
    }
    for (const [play, heard] of loud) {
      const [goal] = effects[play]
      const mean = heard.reduce((a, b) => a + b, 0) / heard.length
      if (Math.abs(mean - goal) > 3) faults.push(`${island} ${play}: ${mean.toFixed(1)} LUFS instead of ${goal}`)
      console.log(`${island.padEnd(9)} ${play.padEnd(8)} ${mean.toFixed(1).padStart(6)} of ${goal.toFixed(1).padStart(6)}   ${heard.map(x => x.toFixed(1)).join('  ')}`)
    }
  }
  await rig.close()
}

const clicking = (at: readonly number[]): string | false => at.length > 0 && `clicks ${at.length} times, first at ${at[0]!.toFixed(4)} s`

function slice(w: Wave, from: number, to: number): Wave {
  const [a, b] = [from, to].map(t => Math.round(t * w.rate)) as [number, number]
  return { rate: w.rate, left: w.left.slice(a, b), right: w.right.slice(a, b) }
}

async function measureScenes(seconds: number, filter: RegExp): Promise<void> {
  const scenes: readonly Scene[] = ['title', 'street', 'code', 'boss', 'race', 'map', 'shop', 'ending']
  // Rounds follow the light, so that a whole fight and a whole race are heard.
  const jobs = scenes.flatMap(scene => islands.flatMap(island => ([[0, 1], [0.3, 3], [1, 5]] as const).map(([lit, round]) => ({ scene, options: { island, lit, round } satisfies MusicOptions, name: `scenes/${scene}-${island}-${lit}` }))))
    .filter(j => filter.test(j.name))
  const rig = await open()
  const crew = [rig, ...(await Promise.all([1, 2, 3].map(() => rig.another())))]
  let next = 0
  await Promise.all(crew.map(async one => {
    while (next < jobs.length) {
      const { scene, options, name } = jobs[next++]!
      const take = await one.record(`${name}.wav`, [{ at: 0, music: scene, options }], seconds, 2)
      const file = join(cache, `${name}.wav`)
      const l = await loudness(file)
      const h = health(load(file))
      await draw(file, seconds)
      console.log(`${name.slice(7).padEnd(24)} ${l.whole.toFixed(1).padStart(6)} LUFS, loudest 400 ms ${l.moment.toFixed(1).padStart(6)}, true peak ${l.peak.toFixed(1).padStart(6)} dB, up to ${take.voices} voices, ${(100 * take.mixed / seconds).toFixed(1)}% of a core`)
      const wrong = [h.broken && 'broken', l.peak > -1 && `true peak ${l.peak}`, h.dc > 5e-4 && `pushed to one side by ${h.dc.toExponential(1)}`, h.first > 1e-3 && `starts at ${h.first.toExponential(1)}`, clicking(h.clicks)].filter(Boolean)
      if (wrong.length) faults.push(`${name}: ${wrong.join(', ')}`)
    }
  }))
  await rig.close()
}

/** A long night: every scene in turn, with somebody typing, walking and lighting lamps all the way through. */
async function measureStay(minutes: number): Promise<void> {
  const seconds = minutes * 60
  const rig = await open('chromium', 'bench.html', ['--js-flags=--expose-gc'])
  const tour: readonly Scene[] = ['street', 'code', 'street', 'boss', 'map', 'race', 'shop', 'street']
  const names = Object.keys(effects) as EffectName[]
  const cues = [
    ...Array.from({ length: Math.ceil(seconds / 40) }, (_, i) => ({ at: i * 40, music: tour[i % tour.length]!, options: { island: islands[Math.floor(i / tour.length) % 6]!, lit: 1, round: 1 + (i % 5) } })),
    ...Array.from({ length: seconds * 4 }, (_, i) => ({ at: 2 + i / 4, play: names[(i * 7) % names.length]!, options: { n: i % 9, step: i % 12 } })),
  ]
  const r = await rig.page.evaluate(([c, s]) => window.bench.stay(c, s, 60), [cues, seconds] as const)
  await rig.close()
  for (const k of r.kept) console.log(`after ${String(Math.round(k.at / 60)).padStart(2)} minutes: ${String(k.nodes).padStart(5)} nodes, ${String(k.voices).padStart(3)} voices, ${(k.bytes / 1048576).toFixed(0)} MB of sound`)
  console.log(`${r.made} nodes made; mixing took ${(r.mixing * 100).toFixed(2)}% of a core, deciding what to play ${(r.planning * 100).toFixed(2)}%`)
  const [first, last] = [r.kept[1] ?? r.kept[0]!, r.kept.at(-1)!]
  if (last.nodes > first.nodes * 1.5 + 200) faults.push(`nodes pile up: ${first.nodes} and later ${last.nodes}`)
}

if (task === 'effects') await measureEffects(rest.length ? islands.filter(i => rest.includes(i)) : islands)
else if (task === 'log') await measureLog(rest[0]!)
else if (task === 'scenes') await measureScenes(Number(rest[0] ?? 60), new RegExp(rest[1] ?? ''))
else if (task === 'stay') await measureStay(Number(rest[0] ?? 10))
else throw new Error(`there is no "${task}", only effects, scenes and stay`)

writeFileSync(join(cache, `${task}-faults.txt`), faults.join('\n'))
console.log(faults.length ? `\n${faults.length} faults:\n${faults.join('\n')}` : '\nno faults')
process.exitCode = faults.length ? 1 : 0
