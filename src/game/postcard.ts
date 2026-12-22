/**
 * A postcard from the town (play/postcard.ts, painted by card.ts): a picture of the street, with everything this player has done hidden in it. It lies among the downloads,
 * where no cleaning up of the browser reaches it, and nobody has to know what a save is.
 *
 * It offers itself once, when a whole street is lit for the first time. Whoever says yes gets a new one with every street after that, and P on the map makes one at any time.
 * There are three ways back: the board on the card, the card dropped onto the window, or P on the map. They only ever add, and who it belongs to is asked when it isn't clear.
 */
import sign from '../ui/fonts/sign.woff2?inline'
import { road } from '../content/path'
import { nameOf } from '../content/town/all'
import { download } from '../play/file'
import { idsOf, type PlayerId, type Save } from '../play/player'
import { BACK, fromLetters, isDue, toLetters, writeCard, type Last } from '../play/postcard'
import { findPlayer, learned, ownLights } from '../play/progress'
import { front, plank } from './card'
import type { Game } from './game'
import { Kept } from './kept'
import { ask, question } from './question'

const LAST = 'unlit/postcard'
/** The town came back while the first picture was there already. The page opens once more to show it, and says it then. */
const AGAIN = 'unlit/came-back'
/** what's written on the board of a card */
const PRESS = 'Give my town its lights back'

const read = (): Last | null => { try { const l: unknown = JSON.parse(localStorage.getItem(LAST) ?? 'null'); return Array.isArray(l) && typeof l[0] === 'number' ? [l[0], l[1] === true] : null } catch { return null } }
const write = (last: Last): void => { try { localStorage.setItem(LAST, JSON.stringify(last)) } catch { /* then they're asked once more */ } }
const houses = (n: number): string => (n === 1 ? 'one house' : `${n} houses`)
const letters = async (b: Blob): Promise<string> => toLetters(new Uint8Array(await b.arrayBuffer()))
const address = async (b: Blob): Promise<string> => `data:${b.type};base64,${await letters(b)}`

export class Postcards {
  private photo: Promise<ImageBitmap> | null = null
  constructor(private g: Game) {}

  /** streets with a light in every house, whoever of the two lit it */
  private get streets(): number { return road.filter(s => s.lessons.every(h => this.g.book.level(h) >= 5)).length }
  /** right after a picture was drawn, or it's black */
  private snap(): Promise<ImageBitmap> { const p = createImageBitmap(this.g.world.ink.gl.domElement); p.catch(() => undefined); return p }

  /** The whole house stands there in its light. The photo costs nothing here, the card is painted later. */
  look(): void { void this.photo?.then(p => p.close()); this.photo = this.g.book instanceof Kept && isDue(read(), this.streets) ? this.snap() : null }

  /** And once whoever lives there has said thank you. here: they're still standing in front of the house, so there's time for a question. */
  async send(house: string, here: boolean): Promise<void> {
    const { photo, g } = this, first = !read(); this.photo = null
    if (!photo || (first && !here)) return // the next house asks
    if (first && !(await question(g, { says: 'Your first street is lit. Shall I put a postcard of it into your Downloads? If your lights are ever gone, it brings all of them back.', yes: 'Yes, please', no: 'No, thanks' }))) { write([this.streets, false]); g.together.say('All right. If you ever want one, press P on the map.', 'postcard'); return }
    // nobody waits for the paint to dry. If it doesn't work, the town is safe where it always is, and there's another one on the map
    void this.post(photo, nameOf(house), 'lit on', first).catch((e: unknown) => console.warn('the postcard:', e))
  }

  private async post(photo: Promise<ImageBitmap>, what: string, how: string, first: boolean): Promise<void> {
    const { g } = this; if (!(g.book instanceof Kept)) return
    const { keeper } = g.book, me = keeper.player(), now = new Date(), name = me.name.v, day = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), island = g.world.island.id, { streets } = this
    const [save, picture, button] = await Promise.all([keeper.writeFile([me.id]), photo.then(p => front(p, island, what, `${how} ${day}`).finally(() => p.close())), plank(PRESS)])
    const page = writeCard({
      picture: await address(picture), button: await address(button), press: PRESS, font: sign, save: await letters(save.blob),
      alt: `${what} at night`, line: `${name ? `${name}’s town` : 'My town'} on ${day}, ${now.getFullYear()}, with ${houses(learned(me).length)} lit`,
    })
    download({ name: `UNLIT postcard${save.name.replace(/^UNLIT/, '').replace(/\.unlit$/, '')}.html`, blob: new Blob([page], { type: 'text/html' }) })
    write([streets, true])
    g.together.say(first ? 'It’s in your Downloads. You get a new one with every street.' : 'Your new postcard is in your Downloads.', 'postcard')
  }

  /** P on the map: one more, or one that comes back. */
  async ask(): Promise<void> {
    const { g } = this, key = await ask(g, 'A postcard has your whole town on it, every light and every line you wrote. It lies in your Downloads, so nothing is ever gone.', [['Enter', 'Make one'], ['B', 'Bring one back'], ['Esc', 'Back']])
    if (key === 'B') return this.pick()
    if (key !== 'Enter') return
    // the paper has to be out of the picture, and right after a picture is the only moment to take it
    await g.wait(0.3); const { strip, lots } = g.world.island, here = lots[strip.lotAt(g.world.body.x).i]
    await this.post(this.snap(), here ? nameOf(here.id) : 'The street', 'on', false).catch((e: unknown) => { console.warn('the postcard:', e); g.together.say('That one didn’t work. Your town is safe, try it once more.', 'postcard', () => true) })
  }

  // ---------------------------------------------------------------- the way back
  /** Before the game looks whether somebody has played here: did they press the board on a card? */
  async open(): Promise<void> {
    addEventListener('storage', e => { if (e.key === BACK && e.newValue) void this.taken() })
    addEventListener('dragover', e => e.preventDefault())
    addEventListener('drop', e => { e.preventDefault(); const [file] = e.dataTransfer?.files ?? []; if (file) void this.bring(file) })
    const n = sessionStorage.getItem(AGAIN); if (n) { sessionStorage.removeItem(AGAIN); this.says(Number(n)) }
    await this.taken()
  }
  private async taken(): Promise<void> {
    let text: string | null = null; try { text = localStorage.getItem(BACK) } catch { return }
    if (!text) return
    const bytes = fromLetters(text); if (bytes) await this.bring(new Blob([bytes]))
    try { localStorage.removeItem(BACK) } catch { /* it brings the same once more, and that changes nothing */ }
  }
  /** Whatever is on it joins what is here, and nothing goes out. */
  async bring(file: Blob): Promise<void> {
    const { g } = this; if (!(g.book instanceof Kept)) return
    const found = await g.book.keeper.readFile(file), [who] = 'who' in found ? found.who : []
    if (!('save' in found) || !who) return g.together.say(found.kind === 'newer' ? 'That postcard is from a newer UNLIT. Get the newest one first, then it brings everything back.' : 'That’s not a postcard from UNLIT. Its name begins with “UNLIT postcard”.', 'postcard', () => true)
    const me = g.book.keeper.player(), theirs = findPlayer(found.save, who.id), same = theirs ? idsOf(theirs).some(id => idsOf(me).includes(id)) : false
    // nobody has lit anything here yet, and nobody with another name has begun
    const empty = ownLights(me) === 0 && (me.name.v === '' || me.name.v.toLocaleLowerCase() === who.name.toLocaleLowerCase())
    if (same || empty) return this.join(found.save, who.id, who.beacons)
    // the first picture has to be there before anybody can be asked, so this doesn't hold up the start
    void question(g, { says: `This postcard is from ${who.name ? `${who.name}’s town` : 'a town'}, with ${houses(who.beacons)} lit. Is that you? What you’ve lit here stays lit.`, yes: 'Yes, bring it back', no: 'No, that’s not me' }).then(yes => (yes ? this.join(found.save, who.id, who.beacons) : undefined))
  }
  private async join(town: Save, id: PlayerId, lit: number): Promise<void> {
    const { g } = this; if (!(g.book instanceof Kept)) return
    const known = g.book.seen('opening'), before = ownLights(g.book.keeper.player())
    await g.book.keeper.bringIn(town, id)
    if (ownLights(g.book.keeper.player()) === before) return g.together.say('Everything on that postcard is here already.', 'postcard', () => true)
    // the first picture is there already and shows the town of somebody new, so it's opened once more
    if (g.titling && g.world.island && !known) { await g.book.keeper.flush(); try { sessionStorage.setItem(AGAIN, String(lit)) } catch { /* then without a word */ } location.reload(); return }
    if (g.world.island) g.catchUp()
    this.says(lit)
  }
  private says(lit: number): void { this.g.together.say(`Your postcard brought everything back. ${lit === 0 ? 'Every light is on again.' : lit === 1 ? 'Your house is lit again.' : `Your ${lit} houses are lit again.`}`, 'postcard', () => true) }
  /** "Been here before?" */
  async pick(): Promise<void> {
    const box = document.createElement('input'); box.type = 'file'; box.accept = '.html,.htm,.unlit'
    const file = await new Promise<File | undefined>(done => { box.addEventListener('change', () => done(box.files?.[0])); box.addEventListener('cancel', () => done(undefined)); box.click() })
    if (file) await this.bring(file)
  }
}
