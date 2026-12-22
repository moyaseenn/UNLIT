/**
 * A save as a file, to carry to another laptop or to keep somewhere safe.
 *
 * Inside is the same text as in the stores, pressed with gzip. A file that was
 * cut short on its way still gives back every line that arrived. Reading one
 * never changes anything: save.ts brings it in, and only ever adds.
 */
import { dayOf } from './days'
import { packLines, unpackLines, type Unpacked } from './pack'
import { insideCard } from './postcard'
import { findPlayer, learned, roster, type Player, type PlayerId, type Save } from './progress'

export interface SaveFile {
  readonly name: string
  readonly blob: Blob
}

const SUFFIX = '.unlit'

/** 2026-12-21, by the calendar on the wall. */
const dateName = (now: number): string => new Date(dayOf(now) * 86_400_000).toISOString().slice(0, 10)

/** Names can hold anything, file names cannot. */
const fileName = (players: readonly Player[], now: number): string => {
  const who = players.map(p => p.name.v.replace(/[^\p{L}\p{M}\p{N} _-]/gu, '').trim()).filter(name => name !== '')
  return ['UNLIT', ...who.slice(0, 3), dateName(now)].join(' ') + SUFFIX
}

export async function writeFile(save: Save, now: number): Promise<SaveFile> {
  const text = new Blob([packLines(save)])
  // A browser too old to press it gets the plain text, which is read just as well.
  const blob = typeof CompressionStream === 'function' ? await new Response(text.stream().pipeThrough(new CompressionStream('gzip'))).blob() : text
  return { name: fileName(roster(save), now), blob: new Blob([blob], { type: 'application/octet-stream' }) }
}

/** Hand a file to the player, the way a page does: it lands among their downloads. */
export function download(file: SaveFile): void {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file.blob)
  link.download = file.name
  link.click()
  // The browser needs the address a moment longer than the click takes.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}

/** Every page begins with it, and no save does. */
const LESS_THAN = 0x3c
/** Far larger than six finished games. Anything bigger is a film picked by accident. */
const LARGEST = 50_000_000

/** Unpress as much as there is. What came before a damaged spot is still good. */
async function unpress(bytes: Uint8Array<ArrayBuffer>): Promise<string> {
  const parts: Uint8Array<ArrayBuffer>[] = []
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader()
  try {
    // A small file can unpress into gigabytes.
    for (let size = 0; size < LARGEST; ) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.length
      parts.push(value)
    }
  } catch {
    // The rest of the file is lost. The lines before it carry their own checksums.
  }
  void reader.cancel().catch(() => undefined)
  return new Blob(parts).text()
}

/** Read what somebody picked as their save. It can be a postcard (postcard.ts), and it can be any file at all. */
export async function readFile(file: Blob): Promise<Unpacked> {
  if (file.size > LARGEST) return { kind: 'foreign' }
  let bytes = new Uint8Array(await file.arrayBuffer())
  if (bytes[0] === LESS_THAN) bytes = insideCard(new TextDecoder().decode(bytes)) ?? bytes
  const pressed = bytes[0] === 0x1f && bytes[1] === 0x8b
  return unpackLines(pressed ? await unpress(bytes) : new TextDecoder().decode(bytes))
}

/** Somebody in a file, for the question "who is this?". */
export interface Arrival {
  readonly id: PlayerId
  readonly name: string
  readonly beacons: number
  readonly last: number
  /**
   * 'known': this laptop has them already, and the file only adds to them.
   * 'namesake': a player here has the same name and may be the same person.
   */
  readonly are: 'known' | 'namesake' | 'new'
}

export const arrivals = (file: Save, here: Save): Arrival[] =>
  roster(file).map(p => {
    const known = [p.id, ...Object.keys(p.ids)].some(id => findPlayer(here, id))
    const same = p.name.v !== '' && Object.values(here.players).some(q => q.name.v.toLocaleLowerCase() === p.name.v.toLocaleLowerCase())
    return { id: p.id, name: p.name.v, beacons: learned(p).length, last: p.last, are: known ? 'known' : same ? 'namesake' : 'new' }
  })
