import { describe, expect, it } from 'vitest'
import { NUMBERS, isHome, makeCode, misread, readCode, readPlace, roomKey } from '../../src/net/code'
import { WORDS } from '../../src/net/words'

/** Letters that sound alike become one, and vowels hardly count: a crude ear, but a strict one. */
const ear = (word: string) => word
  .replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/sh|ch/g, 'x').replace(/th/g, 'f')
  .replace(/c(?=[eiy])/g, 's').replace(/[cq]/g, 'k').replace(/g(?=[eiy])/g, 'j').replace(/[dt]/g, 't').replace(/[bp]/g, 'p')
  .replace(/g/g, 'k').replace(/v/g, 'f').replace(/z/g, 's').replace(/m/g, 'n').replace(/e$/, '').replace(/[aeiouyhw]+/g, 'a').replace(/(.)\1+/g, '$1')

describe('room codes', () => {
  it('are strong enough for a door: 24 bits or more', () => {
    expect(new Set(WORDS).size).toBe(WORDS.length)
    expect(NUMBERS).toHaveLength(76)
    expect(Math.log2(WORDS.length * (WORDS.length - 1) * NUMBERS.length)).toBeGreaterThan(24)
  })

  it('are made of words that are easy to spell and never sound like each other', () => {
    for (const word of WORDS) expect(word).toMatch(/^[a-z]{4,9}$/)
    expect(new Set(WORDS.map(ear)).size).toBe(WORDS.length)
  })

  it('leave out the numbers that sound like another one', () => {
    for (const n of [13, 14, 15, 16, 17, 18, 19, 30, 40, 50, 60, 70, 80, 90]) expect(NUMBERS).not.toContain(n)
  })

  it('come back out of every way of typing them', () => {
    for (let i = 0; i < 2000; i++) {
      const code = makeCode()
      const [first, second, digits] = code.split('-') as [string, string, string]
      expect(first).not.toBe(second)
      expect(readCode(code)).toBe(code)
      expect(readCode(`  ${first.toUpperCase()} ${second}, ${digits} `)).toBe(code)
      expect(readCode(`${digits} ${first} ${second}`)).toBe(code)
    }
  })

  it('are used evenly', () => {
    const seen = new Set<string>()
    for (let i = 0; i < 20_000; i++) seen.add(makeCode().split('-')[1]!)
    expect(seen.size).toBe(WORDS.length)
  })

  it('say which part to ask for again', () => {
    const [first, second] = makeCode().split('-') as [string, string, string]
    expect(misread(`${first} ${second}`)).toEqual({ part: 'number', said: '' })
    expect(misread(`${first} ${second} 13`)).toEqual({ part: 'number', said: '13' })
    expect(misread(`${first} qwrtz 44`)).toEqual({ part: 'word', said: 'qwrtz' })
    expect(misread(`${first} 44`)).toEqual({ part: 'words', said: first })
  })

  it('understand a last letter typed twice', () => {
    for (let i = 0; i < 500; i++) { const code = makeCode(), [a, b, n] = code.split('-') as [string, string, string]; expect(readCode(`  ${a.toUpperCase()}   ${b}${b.at(-1)} ${n} `)).toBe(code) }
  })

  it('forgive one slip in a word, and no more', () => {
    expect(readCode('ambr oter 47')).toBe('amber-otter-47')
    expect(readCode('abmer-ottre-47')).toBe('amber-otter-47')
    expect(readCode('ambber otterr 47')).toBe('amber-otter-47')
    expect(readCode('amberotter47')).toBe('amber-otter-47')
    expect(readCode('ambxx otter 47')).toBeNull()
  })

  it('say no to everything else', () => {
    for (const no of ['', '47', 'amber', 'amber otter', 'amber otter 4', 'amber otter 471', 'amber otter 13', 'amber otter 30', 'amber otter snack 47', 'amber 47 otter 48', '<b>otter</b> 47', 'x'.repeat(10_000)]) {
      expect(readCode(no), no.slice(0, 30)).toBeNull()
    }
  })
})

describe('what the matchmakers see', () => {
  it('is long, always the same for one code, and says nothing about it', async () => {
    const key = await roomKey('amber-otter-47')
    // Written down, because changing how it is made cuts off every older copy of the game.
    expect(key).toBe('86ccddb219e384869a8914b8d960ecac7739fb5338ec076953f852d3cc43e042')
    expect(await roomKey('amber-otter-48')).not.toBe(key)
  })
})

describe('an address in front of a code', () => {
  it('is taken apart', () => {
    expect(readPlace('amber otter 47')).toEqual({ code: 'amber-otter-47' })
    expect(readPlace('192.168.1.23/amber-otter-47')).toEqual({ code: 'amber-otter-47', hub: '192.168.1.23:4180' })
    expect(readPlace('http://192.168.1.23:4181/meet/ Amber Otter 47')).toEqual({ code: 'amber-otter-47', hub: '192.168.1.23:4181' })
    expect(readPlace('sams-mac.local amber otter 47')).toEqual({ code: 'amber-otter-47', hub: 'sams-mac.local:4180' })
  })

  it('only counts inside a home network', () => {
    for (const home of ['10.0.0.2', '172.16.0.1', '172.31.9.9', '192.168.0.10', '127.0.0.1', '169.254.3.4', 'localhost', 'x.local']) expect(isHome(home), home).toBe(true)
    for (const out of ['8.8.8.8', '172.32.0.1', '192.169.0.1', '256.1.1.1', '10.0.0', 'example.com']) expect(isHome(out), out).toBe(false)
    expect(readPlace('52.1.2.3/amber-otter-47')).toBeNull()
    expect(readPlace('192.168.1.23')).toBeNull()
  })
})
