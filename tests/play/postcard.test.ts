/** A postcard is a page with a picture, and the whole save hidden in it (src/play/postcard.ts). What goes in has to come out, or the one copy outside of the browser is worth nothing. */
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { readFile, writeFile } from '../../src/play/file'
import { joinAll, packLines, unpack } from '../../src/play/pack'
import { fromLetters, insideCard, isDue, toLetters, writeCard } from '../../src/play/postcard'
import { ownLights, roster } from '../../src/play/progress'
import type { Save } from '../../src/play/player'

const NOW = Date.UTC(2026, 11, 23, 23)
const here = new URL('./old/', import.meta.url), OLD = readdirSync(here).filter(f => f.endsWith('.json')).sort()
/** a real save, as a version of the game has left it (old.test.ts) */
const old = (name: string): Save => joinAll(Object.values((JSON.parse(readFileSync(new URL(name, here), 'utf8')) as { rows: Record<string, string> }).rows).map(row => { const got = unpack(row); if (got.kind !== 'save') throw new Error(name); return got.save }))
const card = async (save: Save): Promise<string> => writeCard({
  picture: 'data:image/webp;base64,AAAA', button: 'data:image/webp;base64,AAAA', press: 'Give my town its lights back', font: 'data:font/woff2;base64,AAAA',
  alt: 'Radio Tower at night', line: 'Mia’s <b>town</b> & “more”', save: toLetters(new Uint8Array(await (await writeFile(save, NOW)).blob.arrayBuffer())),
})
const read = async (page: string): Promise<Save> => { const got = await readFile(new Blob([page], { type: 'text/html' })); if (!('save' in got) || !got.save) throw new Error(`read as ${got.kind}`); return got.save }

describe('a postcard', () => {
  it('carries a whole town there and back', async () => {
    for (const name of OLD) { const save = old(name), back = await read(await card(save)); expect(packLines(back), name).toBe(packLines(save)); expect(roster(back).map(ownLights), name).toEqual(roster(save).map(ownLights)) }
  })

  it('opens with words that somebody typed, and they stay words', async () => {
    const page = await card(old(OLD[0]!)); expect(page).not.toContain('<b>town'); expect(page).toContain('&#60;b&#62;town')
  })

  it('needs nothing but itself, so it opens in ten years too', async () => {
    const page = await card(old(OLD[0]!)); expect(page.match(/(?:src|href)="(?!data:)[^"]*"|url\("(?!data:)[^"]*"\)|https?:/g)).toBeNull()
  })

  it('turns every length of bytes into letters and back', () => {
    for (const n of [0, 1, 2, 3, 4, 5, 32767, 32768, 32769, 70001]) { const bytes = Uint8Array.from({ length: n }, (_, i) => (i * 31 + (i >> 8)) & 255); expect(fromLetters(toLetters(bytes)), String(n)).toEqual(bytes) }
    expect(fromLetters('not letters at all, é')).toBeUndefined()
  })

  it('gives back what arrived when the page was cut short on its way', async () => {
    const save = old(OLD.at(-1)!), page = await card(save), from = page.indexOf('id="town">') + 10, to = page.indexOf('</script>', from), cut = page.slice(0, from + Math.floor((to - from) * 0.6))
    const lights = roster(await read(cut)).reduce((n, p) => n + ownLights(p), 0); expect(lights).toBeGreaterThan(0)
  })

  it('knows a page that isn’t one', async () => {
    expect(insideCard('<!doctype html><p>A page from anywhere')).toBeUndefined()
    expect('save' in (await readFile(new Blob(['<!doctype html><p>A page from anywhere'])))).toBe(false)
  })
})

describe('when a postcard comes by itself', () => {
  it('is offered once, when the first street is lit', () => { expect(isDue(null, 0)).toBe(false); expect(isDue(null, 1)).toBe(true) })
  it('comes with every street after a yes', () => { expect(isDue([1, true], 1)).toBe(false); expect(isDue([1, true], 2)).toBe(true) })
  it('never comes by itself again after a no', () => { expect(isDue([1, false], 2)).toBe(false); expect(isDue([1, false], 40)).toBe(false) })
})
