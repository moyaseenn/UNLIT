import { describe, expect, it } from 'vitest'
import { apart, older } from '../../src/play/made'

/** A laptop that remembers. */
const laptop = () => {
  const kept = new Map<string, string>()
  return { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v) }
}

describe('opening the older one of two files', () => {
  it('says nothing about the first file, the same file again, and every newer one', () => {
    const disk = laptop()
    expect(older(202612230900, 'UNLIT.html', disk)).toBeNull()
    expect(older(202612230900, 'UNLIT.html', disk)).toBeNull()
    expect(older(202612250900, 'UNLIT (1).html', disk)).toBeNull()
  })
  it('names the newer one, because both lie in the same folder', () => {
    const disk = laptop()
    older(202612230900, 'UNLIT.html', disk)
    older(202612250900, 'UNLIT (1).html', disk)
    expect(older(202612230900, 'UNLIT.html', disk)).toBe('This is an older UNLIT, from December 23. The newer one is called “UNLIT (1).html”. Your lights are in both.')
  })
  it('gives the day when they have the same name, and the hour when they are from the same day', () => {
    const disk = laptop()
    older(202612251810, 'UNLIT.html', disk)
    expect(older(202612230900, 'UNLIT.html', disk)).toBe('This is an older UNLIT, from December 23. You have a newer one on this laptop, from December 25. Your lights are in both.')
    expect(older(202612250005, 'UNLIT.html', disk)).toBe('This is an older UNLIT, from 12:05 AM. You have a newer one on this laptop, from 6:10 PM. Your lights are in both.')
  })
  it('knows where the newest one went when it was renamed or moved', () => {
    const disk = laptop()
    older(202612250900, 'UNLIT (1).html', disk)
    older(202612250900, 'UNLIT.html', disk)
    expect(older(202612230900, 'old.html', disk)).toContain('“UNLIT.html”')
  })
  it('keeps quiet on a server, without storage, and when what it remembers is nonsense', () => {
    const disk = laptop()
    expect(older(0, 'index.html', disk)).toBeNull()
    expect(older(202612230900, 'UNLIT.html', { getItem: () => { throw new Error('no') }, setItem: () => undefined })).toBeNull()
    disk.setItem('unlit/newest', '{"what":1}')
    expect(older(202612250900, 'UNLIT.html', disk)).toBeNull()
    expect(older(202612230900, 'UNLIT.html', disk)).toContain('older UNLIT')
  })
})

describe('two laptops with different files', () => {
  it('tells both of them who needs the newer one', () => {
    expect(apart('Mia', 202612250900, 202612230900)).toBe('Mia has a newer UNLIT than you, from December 25. Ask them for it, nobody loses a light.')
    expect(apart('Mo', 202612230900, 202612250900)).toBe('Mo has an older UNLIT than you, from December 23. Give them your file, nobody loses a light.')
  })
  it('says nothing when both have the same one, or when one of them is not a file', () => {
    expect(apart('Mia', 202612250900, 202612250900)).toBeNull()
    expect(apart('Mia', 0, 202612250900)).toBeNull()
    expect(apart('Mia', 202612250900, 0)).toBeNull()
  })
})
