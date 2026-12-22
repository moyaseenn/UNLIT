/**
 * Shared by the measuring scripts: a server on 127.0.0.1:4181, a browser with
 * the bench open in it, and the arithmetic that turns a recording into numbers.
 */
import { execFile } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import { chromium, firefox, webkit, type Browser, type Page } from 'playwright'
import { createServer, type ViteDevServer } from 'vite'
import type { Cue, Take } from './bench'

const run = promisify(execFile)
export const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
export const cache = join(root, '.cache/sound')
export const browsers = { chromium, firefox, webkit } as const
export type BrowserName = keyof typeof browsers

export interface Rig {
  page: Page
  browser: Browser
  server: ViteDevServer
  record(name: string, cues: readonly Cue[], seconds: number, seed?: number): Promise<Take>
  /** the same, on a page of its own, for running several at once */
  another(): Promise<Pick<Rig, 'page' | 'record'>>
  close(): Promise<void>
}

export async function open(which: BrowserName = 'chromium', path = 'bench.html', args: string[] = []): Promise<Rig> {
  mkdirSync(cache, { recursive: true })
  const server = await createServer({ configFile: join(root, 'tests/audio/vite.config.ts'), logLevel: 'error' })
  await server.listen()
  const browser = await browsers[which].launch({ args: which === 'chromium' ? args : [] })
  const another: Rig['another'] = async () => {
    const page = await browser.newPage()
    page.on('pageerror', e => console.error('page error:', e.message))
    page.on('console', m => m.type() === 'error' && console.error('console:', m.text()))
    await page.goto(`http://127.0.0.1:4181/tests/audio/${path}`)
    if (path === 'bench.html') await page.waitForFunction(() => 'bench' in window)
    return {
      page,
      record: (name, cues, seconds, seed = 1) => page.evaluate(([n, c, s, d]) => window.bench.record(n, c, s, d), [name, cues, seconds, seed] as const),
    }
  }
  return {
    ...(await another()),
    another,
    browser,
    server,
    close: async () => {
      await browser.close()
      await server.close()
    },
  }
}

export interface Wave {
  rate: number
  left: Float32Array
  right: Float32Array
}

export function load(file: string): Wave {
  const raw = readFileSync(file)
  const n = (raw.length - 44) / 8
  const left = new Float32Array(n)
  const right = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    left[i] = raw.readFloatLE(44 + i * 8)
    right[i] = raw.readFloatLE(48 + i * 8)
  }
  return { rate: raw.readUInt32LE(24), left, right }
}

/** Writes a recording the way the bench does. */
export function wav(file: string, { rate, left, right }: Wave): void {
  const out = Buffer.alloc(44 + left.length * 8)
  out.write('RIFF', 0)
  out.writeUInt32LE(36 + left.length * 8, 4)
  out.write('WAVEfmt ', 8)
  out.writeUInt32LE(16, 16)
  out.writeUInt16LE(3, 20)
  out.writeUInt16LE(2, 22)
  out.writeUInt32LE(rate, 24)
  out.writeUInt32LE(rate * 8, 28)
  out.writeUInt16LE(8, 32)
  out.writeUInt16LE(32, 34)
  out.write('data', 36)
  out.writeUInt32LE(left.length * 8, 40)
  for (let i = 0; i < left.length; i++) {
    out.writeFloatLE(left[i]!, 44 + i * 8)
    out.writeFloatLE(right[i]!, 48 + i * 8)
  }
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, out)
}

export interface Loudness {
  /** LUFS over the whole recording */
  whole: number
  /** the loudest 400 ms and the loudest 3 s */
  moment: number
  short: number
  /** dBTP */
  peak: number
  /** how far soft and loud passages lie apart */
  range: number
}

export async function loudness(file: string): Promise<Loudness> {
  if (!existsSync(file)) throw new Error(`no such recording: ${file}`)
  const { stderr } = await run('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true:framelog=verbose', '-f', 'null', '-', '-v', 'verbose'], { maxBuffer: 1 << 28 })
  let moment = -Infinity
  let short = -Infinity
  for (const m of stderr.matchAll(/M:\s*(-?[\d.]+|-inf|nan)\s+S:\s*(-?[\d.]+|-inf|nan)/g)) {
    moment = Math.max(moment, Number(m[1]) || -Infinity)
    short = Math.max(short, Number(m[2]) || -Infinity)
  }
  const end = stderr.slice(stderr.lastIndexOf('Summary:'))
  const find = (re: RegExp) => Number(re.exec(end)?.[1] ?? NaN)
  return { whole: find(/I:\s*(-?[\d.]+) LUFS/), moment, short, peak: find(/Peak:\s*(-?[\d.]+) dBFS/), range: find(/LRA:\s*(-?[\d.]+) LU/) }
}

export interface Health {
  /** share of full scale */
  dc: number
  first: number
  last: number
  top: number
  /** the biggest jump between two samples that nothing around it explains, 1 is as big as the sound itself */
  click: number
  clickAt: number
  broken: boolean
}

/**
 * Looks for faults that ears hear at once: a constant push to one side, a step
 * at the start or the end, and clicks. A click is a sample whose bend is far
 * bigger than the bends in the hundredth of a second on either side of it.
 */
export function health({ rate, left, right }: Wave): Health {
  const n = left.length
  let dc = 0
  let top = 0
  let broken = false
  for (const c of [left, right]) {
    let sum = 0
    for (let i = 0; i < n; i++) {
      const x = c[i]!
      if (!Number.isFinite(x)) broken = true
      sum += x
      top = Math.max(top, Math.abs(x))
    }
    dc = Math.max(dc, Math.abs(sum / n))
  }
  let click = 0
  let clickAt = 0
  const span = Math.round(rate * 0.01)
  for (const c of [left, right]) {
    const bend = new Float32Array(n)
    for (let i = 2; i < n; i++) bend[i] = Math.abs(c[i]! - 2 * c[i - 1]! + c[i - 2]!)
    // Local sizes come from blocks, leaving out the block under test and the ones touching it.
    const blocks = Math.ceil(n / span)
    const size = new Float32Array(blocks)
    for (let b = 0; b < blocks; b++) {
      let worst = 0
      for (let i = b * span; i < Math.min(n, (b + 1) * span); i++) worst = Math.max(worst, bend[i]!)
      size[b] = worst
    }
    for (let b = 2; b < blocks - 2; b++) {
      const around = Math.max(size[b - 2]!, size[b - 1]!, size[b + 1]!, size[b + 2]!)
      const over = size[b]! - around * 2
      if (over > click) {
        click = over
        clickAt = (b * span) / rate
      }
    }
  }
  return { dc, first: Math.max(Math.abs(left[0]!), Math.abs(right[0]!)), last: Math.max(Math.abs(left[n - 1]!), Math.abs(right[n - 1]!)), top, click, clickAt, broken }
}
