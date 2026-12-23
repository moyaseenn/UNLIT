/**
 * A second copy of every town, outside of the browser.
 *
 * A browser can forget everything. A private window does it as soon as it's shut (that's how Mo lost five houses on December 22), and so does somebody who clears the history.
 * "Play UNLIT" on the desktop starts a small helper next to the game (tools/play-unlit/give.py) that writes whatever the game sends into real files, one for each player. When
 * the game comes up and nobody in this browser has ever lit anything, it asks the helper first, and then the first picture asks if you want to go on from there.
 * Without the helper nothing of this happens and nobody notices.
 */
import { merge, type Player, type PlayerId, type Save } from './player'
import { ownLights } from './progress'
import type { Keeper } from './save'

/**
 * A page from the disk talks to the helper on the same laptop, and one that the helper gave out (the iPad's) talks to where it came from. Nobody else has one. A browser that a script
 * drives has none either, unless it brings its own (`window.door`, tools/watch/forgets.mjs): on December 22 the tests of a release wrote their towns in between Mo's.
 */
const helper = (): string | null => {
  if (typeof location === 'undefined') return null
  if (navigator.webdriver) return (globalThis as { door?: string }).door ?? null
  return location.protocol === 'file:' ? 'http://127.0.0.1:8481' : location.port === '8443' ? location.origin : null
}

/** how long the start of the game waits for the answer, and how long nobody is asked again after there was none, in milliseconds */
const PATIENCE = 700, QUIET = 60_000
/** While somebody plays, their town goes out this often at most. */
const OFTEN = 1200

/** Everything the helper has for this device, joined into the save. True when somebody's lights came back that way. */
export async function bringBack(keeper: Keeper, at = helper(), ask: typeof fetch = fetch): Promise<boolean> {
  const lit = (): boolean => keeper.players().some(p => ownLights(p) > 0)
  if (!at || lit()) return false
  let towns: unknown = null
  try { const r = await ask(`${at}/kept`, { signal: AbortSignal.timeout(PATIENCE), cache: 'no-store' }); towns = r.ok ? await r.json() : null } catch { return false }
  if (!Array.isArray(towns)) return false
  // All of them are joined first and come in together, or two people without a name who share a laptop would be taken for one. The first is the one who played last, and sits there afterwards.
  let all: Save | null = null, me: PlayerId | undefined
  for (const text of towns.filter(t => typeof t === 'string').slice(0, 8)) {
    try {
      const found = await keeper.readFile(new Blob([Uint8Array.from(atob(text), c => c.charCodeAt(0))]))
      if ('save' in found && found.who[0]) { all = all ? merge(all, found.save) : found.save; me ??= found.who[0].id }
    } catch { /* one broken file must not keep the others away */ }
  }
  if (all) await keeper.bringIn(all, me)
  return lit()
}

/** From now on whoever plays here is written down over there as well, a moment after anything changed. Gives back a way to stop. */
export function keepOutside(keeper: Keeper, at = helper(), ask: typeof fetch = fetch): () => void {
  if (!at) return () => undefined
  let sent: Player | null = null, timer: ReturnType<typeof setTimeout> | undefined, quiet = 0
  const send = async (): Promise<void> => {
    timer = undefined
    const me = keeper.player(); if (me === sent || !Object.keys(me.buildings).length || Date.now() < quiet) return
    const ok = await keeper.writeFile([me.id]).then(({ blob }) => ask(`${at}/keep?who=${encodeURIComponent(me.id)}`, { method: 'POST', body: blob, keepalive: blob.size < 60_000 })).then(r => r.ok, () => false)
    if (ok) sent = me; else quiet = Date.now() + QUIET
  }
  const soon = (): void => { timer ??= setTimeout(() => void send(), OFTEN) }
  const away = (): void => { if (typeof document === 'undefined' || document.hidden) void send() }
  const deaf = keeper.onChange(soon); soon()
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', away)
  return () => { deaf(); clearTimeout(timer); if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', away) }
}
