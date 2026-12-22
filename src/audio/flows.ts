/**
 * Sounds that last exactly as long as something moves: the line singing under the lantern's hook, air in the ears on
 * a long way down. The game says in every picture how fast it goes. When it stops saying so, the sound dies away by itself.
 */
import type { Bank } from './bank'
import type { Desk } from './desk'

export type FlowName = 'whirr' | 'rush'
export interface FlowOptions {
  /** 0 it stands still, 1 as fast as it gets */
  speed: number
  /** -1 left to 1 right */
  pan?: number
}

interface Layer { gain: GainNode; tone: BiquadFilterNode; source: AudioBufferSourceNode }
interface Flow { layers: Layer[]; side: StereoPannerNode; told: number; speed: number; pan: number }

/** For every layer: how fast the noise runs through, where its colour lies, how narrow it is, and how loud, all by speed. */
type Make = { rate: (u: number) => number; hz: (u: number) => number; q: number; loud: (u: number) => number }
const makes: Record<FlowName, readonly Make[]> = {
  // An iron hook on a rope: the strands go by faster and faster, so its note climbs, and wind comes along.
  whirr: [
    { rate: () => 1, hz: u => 240 + 760 * u, q: 7, loud: u => 0.3 * u ** 0.8 },
    { rate: () => 1.4, hz: u => 700 + 2100 * u, q: 5, loud: u => 0.13 * u },
    { rate: () => 1, hz: u => 420 + 900 * u, q: 0.7, loud: u => 0.09 * u * u },
  ],
  // Air going past two ears.
  rush: [
    { rate: () => 1, hz: u => 260 + 900 * u, q: 0.7, loud: u => 0.2 * u * u },
    { rate: () => 1.3, hz: u => 1400 + 1500 * u, q: 0.8, loud: u => 0.05 * u ** 3 },
  ],
}

/** Seconds without a word after which it is over, and after which its nodes are taken down. */
const QUIET = 0.12, GONE = 1.2

export class Flows {
  private readonly live = new Map<FlowName, Flow>()
  constructor(private readonly desk: Desk, private readonly bank: Bank) {}

  set(name: FlowName, o: FlowOptions, now: number): void {
    if (!Object.hasOwn(makes, name) || !Number.isFinite(o.speed)) return
    const speed = Math.max(0, Math.min(1, o.speed)), pan = Math.max(-0.85, Math.min(0.85, Number.isFinite(o.pan) ? o.pan! : 0))
    let f = this.live.get(name)
    if (!f) { if (speed < 0.02) return; f = this.open(name, pan, now); if (!f) return; this.live.set(name, f) }
    f.told = now
    // A knob is only turned when there is something to turn.
    if (Math.abs(speed - f.speed) > 0.015 || (speed === 0 && f.speed > 0)) {
      f.speed = speed
      makes[name].forEach((m, i) => {
        const l = f.layers[i]!
        l.gain.gain.setTargetAtTime(m.loud(speed), now, 0.045)
        l.tone.frequency.setTargetAtTime(m.hz(speed), now, 0.05)
      })
    }
    if (Math.abs(pan - f.pan) > 0.03) { f.pan = pan; f.side.pan.setTargetAtTime(pan, now, 0.08) }
  }

  tick(now: number): void {
    for (const [name, f] of this.live) {
      if (now - f.told > QUIET && f.speed > 0) { f.speed = 0; for (const l of f.layers) l.gain.gain.setTargetAtTime(0, now, 0.07) }
      if (now - f.told < GONE) continue
      for (const l of f.layers) { l.source.stop(now); l.source.onended = () => { l.source.disconnect(); l.tone.disconnect(); l.gain.disconnect(); f.side.disconnect() } }
      this.live.delete(name)
    }
  }

  private open(name: FlowName, pan: number, now: number): Flow | undefined {
    const spec = { make: 'loop', voice: 'wind', hz: 0 } as const
    if (!this.bank.ready(spec)) return
    const { ctx, effects } = this.desk, side = ctx.createStereoPanner(); side.pan.value = pan; side.connect(effects.dry)
    const layers = makes[name].map(m => {
      const source = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), gain = ctx.createGain()
      source.buffer = this.bank.get(spec); source.loop = true; source.playbackRate.value = m.rate(0)
      tone.type = 'bandpass'; tone.Q.value = m.q; tone.frequency.value = m.hz(0); gain.gain.value = 0
      source.connect(tone).connect(gain).connect(side); source.start(now, (now * 1.7) % 4)
      return { source, tone, gain }
    })
    return { layers, side, told: now, speed: 0, pan }
  }
}
