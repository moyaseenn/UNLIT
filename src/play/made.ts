/**
 * Which UNLIT this is.
 *
 * The two players get a new file every few days, and every laptop keeps the old
 * one beside it: the second download is called "UNLIT (1).html". So one evening
 * somebody opens the old one out of habit. Nothing is lost then, because all of
 * them read the same save. Only the new houses are missing, and nobody knows why.
 *
 * That's why a file knows the minute it was packed (tools/pack.mjs), a laptop
 * remembers the newest one it has opened, and two laptops tell each other theirs.
 */

/** 202612240915 is December 24, 9:15 in the morning. 0 on a server, where there is no file. */
export const MADE = Number(globalThis.document?.querySelector<HTMLMetaElement>('meta[name="made"]')?.content) || 0

const NEWEST = 'unlit/newest'
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

const dayIn = (made: number): string => {
  const text = String(made)
  return `${MONTHS[Number(text.slice(4, 6)) - 1] ?? ''} ${Number(text.slice(6, 8))}`.trim()
}
const hourIn = (made: number): string => {
  const text = String(made), hour = Number(text.slice(8, 10))
  return `${hour % 12 || 12}:${text.slice(10, 12)} ${hour < 12 ? 'AM' : 'PM'}`
}
/** "December 24", or the time of day when the day alone doesn't tell the two apart. */
const when = (made: number, other: number): string => (dayIn(made) === dayIn(other) ? hourIn(made) : dayIn(made))

/** The name of this file on the disk. */
const fileName = (): string => {
  const last = globalThis.location?.pathname.split('/').at(-1) ?? ''
  try { return decodeURIComponent(last) } catch { return last }
}

/** Remembers this file if it's the newest so far. If it isn't, the answer is what to say about it. */
export function older(made = MADE, file = fileName(), disk: Pick<Storage, 'getItem' | 'setItem'> = localStorage): string | null {
  if (!made) return null
  let newest = 0, name = ''
  try { [newest, name] = JSON.parse(disk.getItem(NEWEST) ?? '') as [number, string] } catch { /* the first file on this laptop */ }
  if (!(made < newest)) {
    try { disk.setItem(NEWEST, JSON.stringify([made, file])) } catch { /* then nobody will ever know, and it isn't worth a word */ }
    return null
  }
  const which = name && name !== file ? `The newer one is called “${name}”.` : `You have a newer one on this laptop, from ${when(newest, made)}.`
  return `This is an older UNLIT, from ${when(made, newest)}. ${which} Your lights are in both.`
}

/** What to say when the other laptop has another file. Null when it's the same one, or when nobody can know. */
export function apart(name: string, theirs: number, mine = MADE): string | null {
  if (!mine || !theirs || mine === theirs) return null
  return theirs > mine
    ? `${name} has a newer UNLIT than you, from ${when(theirs, mine)}. Ask them for it, nobody loses a light.`
    : `${name} has an older UNLIT than you, from ${when(theirs, mine)}. Give them your file, nobody loses a light.`
}
