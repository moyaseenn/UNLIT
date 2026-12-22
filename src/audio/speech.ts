/**
 * Who is talking, and which syllable it is right now. A balloon says what it says once (stage/say.ts), the game asks once
 * a picture (game/hear.ts), and the mouth and the voice both follow the same list, so neither moves without the other.
 *
 * Nobody says the whole sentence: what somebody says next to you while you read it gets in the way of reading
 * (docs/research/real/sound.md). So a voice says its first words, up to two seconds of it, and stops at the end of a word.
 */
export type Speaker = 'owner' | 'glim' | 'moth' | 'none'
export interface Syllable { at: number; long: number }

/** People say four to five syllables a second, and a mouth begins to open about a tenth of a second before one hears anything. */
const EACH = 0.215, MOST = 2.1, BEFORE = 0.08

/** The syllables of a sentence that are spoken aloud, and when. */
export function syllables(text: string, most = MOST): Syllable[] {
  const out: Syllable[] = []
  let at = 0
  for (const word of text.replace(/`[^`]*`/g, m => m.slice(1, -1)).split(/\s+/)) {
    if (!/[\p{L}\p{N}]/u.test(word)) continue
    const n = Math.min(4, Math.max(1, (word.toLowerCase().replace(/e\b/, '').match(/[aeiouy]+/g) ?? []).length))
    if (out.length && at + n * EACH > most) break
    // the first one of a word is a little longer, and a comma or a full stop takes a breath
    for (let i = 0; i < n; i++) { const long = EACH * (i ? 0.92 : 1.08); out.push({ at, long }); at += long }
    at += /[.!?:]$/.test(word) ? 0.22 : /[,;]$/.test(word) ? 0.12 : 0.03
  }
  return out
}

interface Voice { all: Syllable[]; t: number; next: number; side: number; /** seconds until the last syllable is over */ done: number }
const now = new Map<Speaker, Voice>()

export const speech = {
  /** Somebody starts to talk. side: where they stand in the picture, -1 to 1. Two people never talk at once: whoever comes second waits until the first one is done. */
  say(who: Speaker, text: string, side = 0): void {
    if (who === 'none') return
    const all = syllables(text), last = all[all.length - 1]; let wait = 0; for (const [o, v] of now) if (o !== who) wait = Math.max(wait, v.done - v.t + 0.25)
    now.set(who, { all, t: -wait, next: 0, side, done: last ? last.at + last.long : 0 })
  },
  /** Their balloon is gone. */
  hush(who: Speaker): void { now.delete(who) },
  /** One picture later. `voice` is called for every syllable that begins. */
  step(dt: number, voice: (who: Speaker, n: number, of: number, side: number) => void): void {
    for (const [who, v] of now) {
      if (v.next < v.all.length && v.t >= v.all[v.next]!.at + BEFORE) { voice(who, v.next, v.all.length, v.side); v.next++ }
      v.t += dt
      if (v.t > v.done) now.delete(who)
    }
  },
  /** How far a mouth is open: 0 shut, 1 as wide as it gets. It opens quickly and shuts slowly, once for every syllable. */
  open(who: Speaker): number {
    const v = now.get(who), s = v?.all.find(q => v.t >= q.at && v.t < q.at + q.long); if (!v || !s) return 0
    const u = (v.t - s.at) / s.long
    return u < 0.4 ? u / 0.4 : (1 - u) / 0.6
  },
  /** Is somebody still at it? */
  talks(who: Speaker): boolean { const v = now.get(who); return !!v && v.t >= 0 },
}
