/**
 * Playing one made sound: its own strength, colour, place and ending.
 *
 * Every sound is a few short-lived nodes that take themselves apart when they
 * finish. A choir of voices has a size; when it is full, the oldest of the least
 * important ones is hushed to make room, quickly but without a click.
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

/** After this many of its own time constants a fade is seventy decibels down and may stop. */
const GONE = 8

export class Voice {
  readonly start: number
  readonly weight: number
  end: number
  private readonly gain: AudioParam
  private readonly source: AudioBufferSourceNode

  constructor(source: AudioBufferSourceNode, gain: AudioParam, start: number, end: number, weight: number) {
    this.source = source
    this.gain = gain
    this.start = start
    this.end = end
    this.weight = weight
  }

  /** Lets go of it sooner than planned. */
  release(at: number, softly: number): void {
    const end = Math.max(at, this.start) + softly * GONE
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

  /** @returns the voice, or null if everything already sounding matters more */
  strike(buffer: AudioBuffer, s: Strike): Voice | null {
    const { ctx } = this
    const rate = s.rate ?? 1
    const loop = s.swells !== undefined
    const holds = s.holds ?? Infinity
    const lets = s.lets ?? 0.1
    const natural = loop ? Infinity : buffer.duration / rate
    const end = Math.min(s.at + natural, s.at + holds + lets * GONE)

    // Bars are handed over a few seconds early, so a voice is only forgotten once it is well past.
    this.live = this.live.filter(v => v.end > s.at - 5)
    const together = this.live.filter(v => v.start <= s.at && v.end > s.at)
    if (together.length >= this.most) {
      const least = together.reduce((a, b) => (b.weight < a.weight || (b.weight === a.weight && b.start < a.start) ? b : a))
      if (least.weight > (s.weight ?? 1)) return null
      least.release(s.at, 0.012)
    }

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

    if (loop) {
      // Every change of level is an approach, never a line, so it can be cut short anywhere without a step.
      gain.gain.setValueAtTime(0, s.at)
      gain.gain.setTargetAtTime(s.gain, s.at, s.swells! / 3)
    } else gain.gain.setValueAtTime(s.gain, s.at)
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
