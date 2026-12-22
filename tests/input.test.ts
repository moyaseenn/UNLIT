import { beforeEach, expect, it } from 'vitest'
import { Input } from '../src/game/input'

// The real thing listens to the page. Here the page is a list of ears.
type Ear = (e: Record<string, unknown>) => void
let ears: Record<string, Ear[]> = {}, hands: Input
class Element {}
const on = (k: string, f: Ear): void => { (ears[k] ??= []).push(f) }
const say = (k: string, code: string, more: object = {}): void => { for (const f of ears[k] ?? []) f({ code, key: code, preventDefault: () => {}, target: null, ...more }) }
const down = (code: string, more?: object): void => say('keydown', code, more), up = (code: string, more?: object): void => say('keyup', code, more)
const seen = (): string => Object.entries(hands.read()).filter(([, v]) => v).map(([k]) => k).join(' ')

beforeEach(() => {
  ears = {}; Object.assign(globalThis, { addEventListener: on, HTMLElement: Element, HTMLInputElement: Element, HTMLTextAreaElement: Element, innerWidth: 1366, innerHeight: 768 })
  hands = new Input({ addEventListener: () => {} } as unknown as HTMLElement)
})

it('a tap between two pictures counts once', () => {
  down('Space'); up('Space'); expect(seen()).toBe('jump anew'); expect(seen()).toBe('')
  down('ArrowRight'); up('ArrowRight'); expect(seen()).toBe('right'); expect(seen()).toBe('')
})
it('pressed again between two pictures is a new jump, held is not', () => {
  down('Space'); expect(seen()).toBe('jump anew'); expect(seen()).toBe('jump'); down('Space', { repeat: true }); expect(seen()).toBe('jump')
  up('Space'); down('Space'); expect(seen()).toBe('jump anew')
})
it('with both arrows down the newer one wins, and the older one goes on when it is let go of', () => {
  down('ArrowRight'); expect(seen()).toBe('right'); down('ArrowLeft'); expect(seen()).toBe('left'); up('ArrowLeft'); expect(seen()).toBe('right')
})
it('an arrow that is still held when a program closes counts at once, a space does not', () => {
  hands.free = false; hands.let(); down('ArrowLeft'); down('Space'); expect(seen()).toBe('')
  hands.let(); hands.free = true; expect(seen()).toBe('left')
})
it('nothing gets stuck: not behind the command key, not in another window', () => {
  down('ArrowRight'); expect(seen()).toBe('right'); up('Meta', { key: 'Meta' }); expect(seen()).toBe('')
  down('ArrowRight'); say('blur', ''); expect(seen()).toBe('')
})
