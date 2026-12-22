/**
 * Turns what a watched program says about itself into the events the stage plays.
 *
 * lib/unlit/Look.java sends one short text for every event, with numbers for the places
 * and names in it (weave.ts made both lists). This side knows what those numbers mean,
 * which calls the player should see, and when a name is gone.
 */
import type { TraceEvent, Val } from '../types.ts'
import type { Method, Woven } from './weave.ts'

/** About as much as anybody will ever look at. */
const MOST_EVENTS = 4000
/** Letters in all pictures together: big things drawn again and again end the story sooner. */
const MOST_LETTERS = 4_000_000

/** One open call. */
interface Frame {
  fn: string
  /** its depth on the stage */
  d: number
  /** false for a call the player did not write, such as the check around their code */
  shown: boolean
  /** the line it is at */
  line: number
  /** the names it has on show, and the line that last gave each its value */
  names: Map<string, number>
}

/** 'Solution$Lamp' is Lamp, 'Solution$1Pet' is Pet, and a class without a name is nothing. */
const simple = (cls: string): string => cls.slice(cls.lastIndexOf('$') + 1).replace(/^\d+/, '')

/** How the stage names a call: 'Lamp.<init>', 'Lamp.glow', or 'glow' when it belongs to the program itself. */
function spokenName(m: Method, onObject: boolean): string {
  if (m.kind === 'lambda') return 'lambda'
  const cls = simple(m.cls)
  if (m.kind === 'new') return `${cls}.<init>`
  return !cls || (!onObject && (m.cls === 'Solution' || m.cls === 'Main')) ? m.name : `${cls}.${m.name}`
}

const NOTHING: Val = { t: 'none', r: 'void' }
/** what a call hands back when an exception ends it */
const BROKEN: Val = { t: 'other', r: 'error' }

export class Recorder {
  readonly events: TraceEvent[] = []
  private readonly woven: Woven
  private readonly tell: ((events: TraceEvent[]) => void) | undefined
  private told = 0
  private readonly frames: Frame[] = [{ fn: '', d: 0, shown: false, line: 0, names: new Map() }]
  private printed = ''
  private letters = 0

  /** `tell` gets the events in small parcels while the program still runs. */
  constructor(woven: Woven, tell?: (events: TraceEvent[]) => void) {
    this.woven = woven
    this.tell = tell
  }

  /** The story is long enough: nobody will watch the rest. */
  get full(): boolean {
    return this.events.length >= MOST_EVENTS || this.letters > MOST_LETTERS
  }

  private add(e: TraceEvent): void {
    this.flush()
    this.events.push(e)
    if (this.tell) {
      // The first few at once: a program can get stuck on its first line.
      const wait = this.events.length < 200 ? 1 : 100
      if (this.events.length - this.told >= wait) {
        this.tell(this.events.slice(this.told))
        this.told = this.events.length
      }
    }
  }

  /** Text appears letter by letter, and becomes one event when something else happens. */
  print(text: string): void {
    this.printed += text
  }
  flush(): void {
    if (this.printed) this.events.push({ k: 'out', s: this.printed })
    this.printed = ''
  }

  private get top(): Frame {
    return this.frames.at(-1) ?? { fn: '', d: 0, shown: false, line: 0, names: new Map() }
  }
  private name(id: string): string {
    return this.woven.names[Number(id)] ?? ''
  }
  private site(id: string | undefined) {
    return this.woven.sites[Number(id)]
  }

  /** Takes one event as Look.java words it. */
  say(text: string): void {
    this.letters += text.length
    const cut = (from: string, parts: number): string[] => {
      const out: string[] = []
      for (; parts > 1; parts--) {
        const at = from.indexOf(' ')
        out.push(at < 0 ? from : from.slice(0, at))
        from = at < 0 ? '' : from.slice(at + 1)
      }
      return [...out, from]
    }
    const [kind = '', rest = ''] = cut(text, 2)
    if (kind === 'line') {
      const site = this.site(rest.split(' ')[1])
      if (!site?.line) return
      const frame = this.top
      const { d, names } = frame
      for (const [n, line] of names) {
        // At the head of `for (int x : xs)` there is no x, strictly speaking. But that line is
        // about to give it the next value, and a name that comes and goes would only flicker.
        if (site.scope.includes(n) || line === site.line) continue
        names.delete(n)
        this.add({ k: 'del', n, d })
      }
      frame.line = site.line
      this.add({ k: 'line', l: site.line, d })
    } else if (kind === 'test') {
      const [, id, yes] = rest.split(' ')
      const site = this.site(id)
      if (site?.line) this.add({ k: 'test', l: site.line, yes: yes === 'yes', d: this.top.d })
    } else if (kind === 'set') {
      const [depth, id = '', json = ''] = cut(rest, 3)
      const n = this.name(id)
      const frame = this.frames[Number(depth)]
      if (!frame) return
      // Static fields come with depth 0. They belong to no call and stay to the end.
      if (depth !== '0') frame.names.set(n, frame.line)
      this.add({ k: 'set', n, v: JSON.parse(json) as Val, d: frame.d })
    } else if (kind === 'call') this.call(rest)
    else if (kind === 'ret') {
      const json = cut(rest, 2)[1]
      this.leave(json ? (JSON.parse(json) as Val) : NOTHING)
    } else if (kind === 'back') while (this.frames.length > Number(rest) + 1) this.leave(BROKEN)
    else if (kind === 'ask') this.add({ k: 'ask', s: '', reply: JSON.parse(rest) as string })
  }

  private call(rest: string): void {
    const [head = '', ...given] = rest.split('\t')
    const site = this.site(head.split(' ')[1])
    if (!site) return
    const args = given.map((a): [string, Val] => {
      const at = a.indexOf(' ')
      return [this.name(a.slice(0, at)), JSON.parse(a.slice(at + 1)) as Val]
    })
    // The outermost call is the program itself. A static block runs when a class is first
    // named, which nobody asked for, so its lines simply happen where they happen.
    const outer = this.top
    const shown = this.frames.length > 1 && site.line > 0 && site.method.kind !== 'static'
    const d = outer.d + (shown ? 1 : 0)
    const fn = spokenName(site.method, args[0]?.[0] === 'this')
    this.frames.push({ fn, d, shown, line: 0, names: new Map(shown ? args.map(([n]) => [n, 0]) : []) })
    if (shown) this.add({ k: 'call', fn, l: site.line, d, args })
  }

  private leave(v: Val): void {
    const frame = this.frames.pop()
    if (frame?.shown) this.add({ k: 'ret', fn: frame.fn, v, d: frame.d })
  }
}
