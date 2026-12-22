/**
 * Turns the raw event stream of a run into moments the stage can play.
 *
 * A moment is "Glim is on this line, and this is what the line did". Each one
 * carries the whole state after it (names, screen, call stack), so the player
 * can step forwards and backwards and jump anywhere without replaying.
 */
import type { RepoView, TraceEvent, Val } from '../engine/types'
import { short } from './shown'

export type Effect =
  | { k: 'read'; n: string; v: Val; c0: number; c1: number }
  | { k: 'calc'; v: Val; c0: number; c1: number }
  | { k: 'set'; n: string; v: Val; was?: Val }
  | { k: 'del'; n: string }
  | { k: 'out'; s: string }
  | { k: 'ask'; s: string; reply: string }
  | { k: 'test'; yes: boolean }
  | { k: 'repo'; repo: RepoView }

export interface Frame {
  /** what was asked, `fare(6, 3)`; null for the main program */
  call: string | null
  names: ReadonlyMap<string, Val>
}

export interface Moment {
  kind: 'start' | 'line' | 'call' | 'return' | 'error'
  /** 1-based; 0 when Glim is nowhere yet */
  line: number
  file?: string
  depth: number
  /** the function being entered or left, and how it was asked */
  fn?: string
  call?: string
  /** what it was given, or what it gives back */
  args?: [string, Val][]
  value?: Val
  error?: { kind: string; msg: string }
  effects: Effect[]
  /** state after this moment, outermost call first */
  frames: readonly Frame[]
  screen: string
  repo?: RepoView
}

const top: Frame = { call: null, names: new Map() }

/** `total([3, 5], 2)`, shortened so that it fits on a board. Making an object is written the way it was asked for. */
const asked = (name: string, all: readonly [string, Val][]): string => {
  const [cls, method] = name.split('.')
  const fn = method === '__init__' || method === '<init>' ? cls! : (method ?? name)
  const args = all[0]?.[0] === 'self' || all[0]?.[0] === 'this' ? all.slice(1) : all
  const each = args.length > 3 ? 7 : args.length > 1 ? 11 : 18
  return `${fn}(${args.map(([, v]) => short(v.r, each)).join(', ')})`
}

function withName(frame: Frame, n: string, v: Val | null): Frame {
  const names = new Map(frame.names)
  if (v) names.set(n, v)
  else names.delete(n)
  return { call: frame.call, names }
}

export function toMoments(events: readonly TraceEvent[]): Moment[] {
  const out: Moment[] = []
  let frames: readonly Frame[] = [top]
  let screen = ''
  let repo: RepoView | undefined
  // The line each open call is waiting on, so a return lands where the call was made.
  const waiting: { line: number; file?: string }[] = []
  let now: Moment = { kind: 'start', line: 0, depth: 0, effects: [], frames, screen }
  out.push(now)

  const open = (m: Omit<Moment, 'effects' | 'frames' | 'screen'>) => {
    now = { ...m, effects: [], frames, screen, repo }
    out.push(now)
  }
  const settle = () => {
    now.frames = frames
    now.screen = screen
    now.repo = repo
  }

  // Git shows its folder before anything runs. There every command starts with an empty wall.
  const git = events[0]?.k === 'repo'
  for (const e of events) {
    switch (e.k) {
      case 'line':
        if (git) screen = ''
        open({ kind: 'line', line: e.l, file: e.file, depth: e.d })
        break
      case 'read':
        now.effects.push({ k: 'read', n: e.n, v: e.v, c0: e.c0, c1: e.c1 })
        break
      case 'calc':
        now.effects.push({ k: 'calc', v: e.v, c0: e.c0, c1: e.c1 })
        break
      case 'set': {
        // A change can reach a name in an outer frame (a list changed in place).
        const at = Math.min(e.d, frames.length - 1)
        const frame = frames[at] ?? top
        const was = frame.names.get(e.n)
        frames = frames.map((f, i) => (i === at ? withName(f, e.n, e.v) : f))
        now.effects.push({ k: 'set', n: e.n, v: e.v, was })
        settle()
        break
      }
      case 'del': {
        const at = Math.min(e.d, frames.length - 1)
        frames = frames.map((f, i) => (i === at ? withName(f, e.n, null) : f))
        now.effects.push({ k: 'del', n: e.n })
        settle()
        break
      }
      case 'out':
        screen += e.s
        now.effects.push({ k: 'out', s: e.s })
        settle()
        break
      case 'ask':
        screen += e.s
        now.effects.push({ k: 'ask', s: e.s, reply: e.reply })
        settle()
        break
      case 'test':
        now.effects.push({ k: 'test', yes: e.yes })
        break
      case 'repo':
        repo = e.repo
        now.effects.push({ k: 'repo', repo: e.repo })
        settle()
        break
      case 'call':
        waiting.push({ line: now.line, file: now.file })
        frames = [...frames, { call: asked(e.fn, e.args), names: new Map(e.args) }]
        open({ kind: 'call', line: e.l, file: e.file, depth: e.d, fn: e.fn, call: asked(e.fn, e.args), args: e.args })
        break
      case 'ret': {
        const back = waiting.pop() ?? { line: now.line }
        if (frames.length > 1) frames = frames.slice(0, -1)
        open({ kind: 'return', line: back.line, file: back.file, depth: Math.max(0, e.d - 1), fn: e.fn, value: e.v })
        break
      }
      case 'err':
        open({ kind: 'error', line: e.l ?? now.line, file: e.file ?? now.file, depth: now.depth, error: { kind: e.kind, msg: e.msg } })
        break
    }
  }
  return out
}

/**
 * How long each moment stays on screen, in milliseconds. The first few are slow
 * enough to read, then the run gathers speed so that even a thousand steps fit
 * in the budget. This is what makes a loop feel like a loop.
 */
export function tempo(count: number, first = 460, budget = 7000, least = 14): number[] {
  if (count <= 0) return []
  if (count * first <= budget) return Array.from({ length: count }, () => first)
  // Find the ratio r so that first * (1 + r + r² + …) meets the budget.
  let lo = 0.2
  let hi = 1
  for (let i = 0; i < 40; i++) {
    const r = (lo + hi) / 2
    const sum = r === 1 ? count : (1 - r ** count) / (1 - r)
    if (first * sum > budget) hi = r
    else lo = r
  }
  return Array.from({ length: count }, (_, i) => Math.max(least, first * lo ** i))
}
