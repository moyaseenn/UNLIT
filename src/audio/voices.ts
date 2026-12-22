/**
 * Playing one made sound: its own strength, colour, place and ending.
 *
 * Every sound is a few short-lived nodes that take themselves apart when they
 * finish. A choir of voices has a size; when it is full, the oldest of the least
 * important ones is hushed to make room, quickly but without a click. Sounds are
 * ordered ahead of time and not always in order, so there has to be room at
 * every moment the new one would be heard, not only when it begins.
 */
export interface Strike {
  at: number
  /** straight gain, 1 is as it was made */
  gain: number
  to: AudioNode
  /** a second way out, to the room */
  wet?: AudioNode
  send?: number
  side?: number
  /** pitch and speed */
  rate?: number
  /** begins this many cents away and arrives in `glide` seconds */
  from?: number
  glide?: number
  /** seconds before it is let go, and how softly */
  holds?: number
  lets?: number
  /** goes round and round until let go, after swelling for this long */
  swells?: number
  /** Hz above which it is dulled */
  dull?: number
  /** 0 is the first to be hushed */
  weight?: number
}

/** After this many of its own time constants a fade is fifty decibels down, below everything else that is going on, and may stop. */
const GONE = 6

/** Seconds, as a time constant: as fast as a sound can be stopped without a click. */
const HUSH = 0.012

export class Voice {
  readonly start: number
  readonly weight: number
  end: number
  /** it has a place in the choir until then. Somebody who was pushed out goes on fading for a moment after that */
  until: number
  private readonly gain: AudioParam
  private readonly source: AudioBufferSourceNode

  constructor(source: AudioBufferSourceNode, gain: AudioParam, start: number, end: number, weight: number) {
    this.source = source
    this.gain = gain
    this.start = start
    this.end = end
    this.until = end
    this.weight = weight
  }

  /** Lets go of it sooner than planned. */
  release(at: number, softly: number): void {
    const from = Math.max(at, this.start)
    this.until = Math.min(this.until, from)
    const end = from + softly * GONE
    if (end >= this.end) return
    this.gain.cancelScheduledValues(at)
    this.gain.setTargetAtTime(0, at, softly)
    this.source.stop(end)
    this.end = end
  }
}

export class Voices {
  private readonly ctx: BaseAudioContext
  private readonly most: number
  private live: Voice[] = []

  constructor(ctx: BaseAudioContext, most: number) {
    this.ctx = ctx
    this.most = most
  }

  /** How many are sounding at a moment. */
  sounding(now: number): number {
    return this.live.filter(v => v.start <= now && v.end > now).length
  }

  /**
   * Finds a place from one moment to another, hushing whoever matters less.
   * @returns how many seconds of it there are; 0 if everything already sounding matters more
   */
  private place(from: number, to: number, weight: number): number {
    const near = this.live.filter(v => v.start < to && v.until > from)
    const moments = [from, ...near.map(v => v.start).filter(t => t > from).sort((a, b) => a - b)]
    for (const t of moments) {
      const together = near.filter(v => v.start <= t && v.until > t)
      if (together.length < this.most) continue
      const least = together.reduce((a, b) => (b.weight < a.weight || (b.weight === a.weight && b.start < a.start) ? b : a))
      if (least.weight > weight) return t - from
      least.release(t, HUSH)
    }
    return Infinity
  }

  /** @returns the voice, or null if there is no place for it */
  strike(buffer: AudioBuffer, s: Strike): Voice | null {
    const { ctx } = this
    const rate = s.rate ?? 1
    const loop = s.swells !== undefined
    const natural = loop ? Infinity : buffer.duration / rate
    const wishes = s.holds ?? Infinity
    this.live = this.live.filter(v => v.end > ctx.currentTime)
    const free = this.place(s.at, s.at + Math.min(natural, wishes + (s.lets ?? 0.1) * GONE), s.weight ?? 1)
    if (free < HUSH) return null
    const holds = Math.min(wishes, free)
    const lets = free < wishes ? HUSH : s.lets ?? 0.1
    const end = Math.min(s.at + natural, s.at + holds + lets * GONE)

    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = loop
    if (s.from) {
      source.playbackRate.setValueAtTime(rate * 2 ** (s.from / 1200), s.at)
      source.playbackRate.exponentialRampToValueAtTime(rate, s.at + (s.glide ?? 0.08))
    } else source.playbackRate.value = rate
    const gain = ctx.createGain()
    const nodes: AudioNode[] = [source, gain]
    let head: AudioNode = source
    if (s.dull !== undefined) {
      const f = ctx.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = Math.min(s.dull, ctx.sampleRate * 0.45)
      f.Q.value = 0.5
      head = head.connect(f)
      nodes.push(f)
    }
    head.connect(gain)
    let tail: AudioNode = gain
    if (s.side) {
      const pan = ctx.createStereoPanner()
      pan.pan.value = Math.max(-1, Math.min(1, s.side))
      tail = tail.connect(pan)
      nodes.push(pan)
    }
    tail.connect(s.to)
    if (s.wet && s.send) {
      const send = ctx.createGain()
      send.gain.value = s.send
      tail.connect(send).connect(s.wet)
      nodes.push(send)
    }

    // Set at once and not at the moment it starts: rounding can put that one sample too late, and the sample before it would get through at full strength.
    gain.gain.value = loop ? 0 : s.gain
    // Every change of level is an approach, never a line, so it can be cut short anywhere without a step.
    if (loop) gain.gain.setTargetAtTime(s.gain, s.at, s.swells! / 3)
    if (holds !== Infinity) gain.gain.setTargetAtTime(0, s.at + holds, lets)

    // Starting a loop somewhere else each time keeps two chords from ever lining up.
    if (loop) source.start(s.at, (s.at * 7.13) % buffer.duration)
    else source.start(s.at)
    if (end !== Infinity) source.stop(end + 0.02)
    source.onended = () => {
      for (const n of nodes) n.disconnect()
    }
    const voice = new Voice(source, gain.gain, s.at, end, s.weight ?? 1)
    this.live.push(voice)
    return voice
  }
}
