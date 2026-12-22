/**
 * A postcard from the town: a page with a picture on it, and the whole save
 * hidden inside.
 *
 * It lies among the downloads, outside of the browser, where no cleaning up of
 * the browser reaches it. A double click opens it like every page. Its button
 * lays the save where UNLIT finds it (BACK), because in Chrome and Edge all
 * pages from the disk share one drawer. Firefox keeps them apart, so there the
 * card is picked, or dropped into the game, and readFile() finds what's inside.
 *
 * What it was made of and why: docs/research/real/saves.md.
 */

/** Where a postcard lays its save for the game. */
export const BACK = 'unlit/back'

/** How many streets were lit when the last one was sent or offered, and whether they want them. */
export type Last = readonly [streets: number, yes: boolean]
/** The first one is offered when a whole street is lit. After a yes there's one with every street, after a no never again by itself. */
export const isDue = (last: Last | null, streets: number): boolean => (last ? last[1] && streets > last[0] : streets > 0)

export interface Card {
  /** the picture on its front, as an address with everything in it */
  readonly picture: string
  /** what's to be seen on it, for whoever can't see it */
  readonly alt: string
  /** a line under it */
  readonly line: string
  /** the save file, as letters */
  readonly save: string
  /** the board to press, also a picture, and what's written on it */
  readonly button: string
  readonly press: string
  /** a font for the few words, also as an address with everything in it. Without one the browser takes its own */
  readonly font?: string
}

const safe = (text: string): string => text.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`)

/** The page itself. It has to open in ten years too, so it needs nothing but itself. */
export const writeCard = ({ picture, alt, line, save, button, press, font }: Card): string => `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>A postcard from UNLIT</title><link rel="icon" href="data:,">
<style>
${font ? `@font-face { font-family: Card; src: url("${font}") format("woff2"); }` : ''}
html { height: 100%; background: #17152f radial-gradient(circle at 50% 38%, #43356d, #17152f 78%); }
body { min-height: 100%; margin: 0; display: grid; place-content: center; justify-items: center; gap: 14px; padding: 22px 16px; box-sizing: border-box; font: 22px/1.35 Card, Georgia, serif; color: #f3e3bd; text-align: center; }
.card { width: min(92vw, 104vh, 1000px); rotate: -1.1deg; filter: drop-shadow(0 14px 14px #06041599); }
p { margin: 0; max-width: 34em; text-wrap: balance; }
button { all: unset; cursor: pointer; margin-top: 8px; filter: drop-shadow(0 7px 5px #06041599); } button img { display: block; width: min(88vw, 520px); }
button:hover { filter: brightness(1.12) drop-shadow(0 7px 5px #06041599); } button:active { translate: 0 4px; filter: drop-shadow(0 2px 2px #06041599); } button:focus-visible { outline: 3px solid #ffd35c; outline-offset: 4px; border-radius: 6px; }
</style>
<img class="card" src="${picture}" alt="${safe(alt)}">
<p>${safe(line)}</p>
<button type="button"><img src="${button}" alt="${safe(press)}"></button>
<p id="says" role="status">Keep this card. If your lights are ever gone, open it and press the board.</p>
<script type="text/plain" id="town">${save}</script>
<script>
document.querySelector('button').onclick = function () {
  var says = document.getElementById('says')
  try {
    if (/Firefox/.test(navigator.userAgent)) throw 0
    localStorage.setItem('${BACK}', document.getElementById('town').textContent)
    says.textContent = 'Done. Open UNLIT now, and every light on this card is lit again. Whatever you’ve lit since then stays.'
  } catch (e) { says.textContent = 'This browser keeps UNLIT and this card apart. Open UNLIT and drop this file into its window.' }
}
</script>
`

const LETTERS = 0x8000
export const toLetters = (bytes: Uint8Array): string => {
  let out = ''
  for (let i = 0; i < bytes.length; i += LETTERS) out += String.fromCharCode(...bytes.subarray(i, i + LETTERS))
  return btoa(out)
}
/** Undefined when it isn't what toLetters() wrote. */
export function fromLetters(text: string): Uint8Array<ArrayBuffer> | undefined {
  try { return Uint8Array.from(atob(text.trim()), c => c.charCodeAt(0)) } catch { return undefined }
}

/** The save inside a postcard. Undefined when this page isn't one. */
export function insideCard(page: string): Uint8Array<ArrayBuffer> | undefined {
  const [, text] = /<script type="text\/plain" id="town">([A-Za-z0-9+/=\s]*)/.exec(page) ?? []
  return text ? fromLetters(text) : undefined
}
