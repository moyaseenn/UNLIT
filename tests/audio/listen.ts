/**
 * The listening room: every scene, island and effect behind a button, on the
 * same `sound` the game uses. node tests/audio/listen-server.ts opens it on
 * 127.0.0.1:4181/tests/audio/listen.html.
 */
import { effectNames, sound, type EffectName, type EffectOptions, type MusicOptions, type Scene } from '../../src/audio'

const room = document.querySelector<HTMLElement>('#room')!
const scenes: readonly Scene[] = ['title', 'street', 'code', 'boss', 'race', 'map', 'shop', 'ending']
const islands = ['saltwick', 'deepwick', 'cogwick', 'foxwick', 'starwick', 'dawnwick'] as const

const now: Required<Pick<MusicOptions, 'island' | 'lit' | 'round'>> & { scene: Scene } = { scene: 'street', island: 'saltwick', lit: 0, round: 1 }
const said = document.createElement('p')
said.id = 'now'

function play(): void {
  const { scene, ...options } = now
  sound.music(scene, options)
  said.textContent = `${scene} on ${options.island}, ${Math.round(options.lit * 100)}% lit, round ${options.round}`
  for (const b of room.querySelectorAll<HTMLButtonElement>('button[data-of]')) b.ariaPressed = String(b.textContent === now[b.dataset.of as 'scene' | 'island'])
}

const heading = (text: string) => {
  const h = document.createElement('h2')
  h.textContent = text
  room.append(h)
}

function button(text: string, press: () => void, of?: 'scene' | 'island'): void {
  const b = document.createElement('button')
  b.textContent = text
  if (of) b.dataset.of = of
  b.addEventListener('click', press)
  room.append(b)
}

function slider(name: string, max: number, step: number, value: number, moved: (value: number) => void): void {
  const label = document.createElement('label')
  const input = document.createElement('input')
  const output = document.createElement('output')
  Object.assign(input, { type: 'range', min: '0', max: String(max), step: String(step), value: String(value) })
  output.textContent = String(value)
  input.addEventListener('input', () => {
    output.textContent = input.value
    moved(Number(input.value))
  })
  label.append(name, input, output)
  room.append(label)
}

heading('Scene')
for (const scene of scenes) button(scene, () => (now.scene = scene, play()), 'scene')
heading('Island')
for (const island of islands) button(island, () => (now.island = island, play()), 'island')
heading('How things stand')
slider('lit', 1, 0.01, 0, lit => (now.lit = lit, play()))
slider('round', 6, 1, 1, round => (now.round = Math.max(1, round), play()))
slider('music', 1, 0.05, 0.7, level => sound.setVolume('music', level))
slider('effects', 1, 0.05, 0.8, level => sound.setVolume('effects', level))
room.append(said)

heading('Typing')
const text = document.createElement('textarea')
text.placeholder = 'type here'
text.addEventListener('keydown', e => sound.play(e.key === ' ' ? 'space' : e.key === 'Enter' ? 'enter' : e.key === 'Backspace' ? 'erase' : 'key', { key: e.key }))
room.append(text)

heading('A program running')
/** for i in range(4): two lines inside, then the end; and a function that calls itself */
const loop = [1, ...Array.from({ length: 4 }, () => [2, 3, 4]).flat(), 5]
button('a loop, four times round', () => {
  sound.play('run')
  loop.forEach((line, i) => setTimeout(() => sound.notes.line(0, line), 500 + i * 170))
})
button('a function calling itself', () => {
  sound.play('run')
  const steps: (() => void)[] = []
  for (let d = 0; d < 4; d++) steps.push(() => sound.notes.line(d, 2), () => sound.notes.line(d, 3), () => sound.notes.call(d + 1))
  for (let d = 4; d > 0; d--) steps.push(() => sound.notes.line(d, 4), () => sound.notes.back(d - 1))
  steps.forEach((step, i) => setTimeout(step, 500 + i * 190))
})
button('five lamps', () => [0, 1, 2, 3, 4].forEach(n => setTimeout(() => sound.play('lamp', { n, of: 5 }), n * 260)))
button('four nights, the last one fails', () => [0, 1, 2, 3].forEach(n => setTimeout(() => sound.play('shutter', { n, of: 4, yes: n < 3 }), n * 210)))

heading('Effects')
const extra: Partial<Record<EffectName, EffectOptions>> = { bell: { hour: 3 }, land: { force: 0.7 }, note: { n: 8 } }
for (const name of effectNames) button(name, () => sound.play(name, extra[name]))

for (const kind of ['pointerdown', 'keydown'] as const) addEventListener(kind, () => sound.unlock())
// For trying things out in the console, and for the live test.
Object.assign(window, { sound, effectNames })
play()
