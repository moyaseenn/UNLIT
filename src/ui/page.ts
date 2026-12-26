/**
 * How big the page really is, and nothing of Safari's in front of it (Mo, 32: "everything is so like compressed, and like she has to refresh"). On an iPad three things went wrong:
 * - Two fingers on the code zoom into the page. From then on Safari's `innerWidth` is only the piece one sees (463 of 1133), and whatever is measured in that moment stays that small,
 *   also when she zooms out again, because no `resize` comes. So the page counts and not the piece, nobody can zoom by accident, and a page that got another size always says so.
 * - Safari pushes the page up to show the line one types in. Everything here always fits, so it goes right back.
 * - With a keyboard at the iPad, Safari lays a strip with little arrows over the board that says which keys count, right over "⌘ Enter Light it". A field that asks for no keyboard on the
 *   glass doesn't get it. Only an iPad that has a real keyboard may ask for that, and that's one where a key came without any field to write in.
 * This has to be the first thing main.ts brings in, before anybody measures.
 */
const root = document.documentElement
let wide = root.clientWidth || 1, high = root.clientHeight || 1
// (a page that is nothing wide for a moment, while Safari puts it away or brings it back, keeps the size it had: everything in the game is divided by that)
const look = (): boolean => { const w = root.clientWidth || wide, h = root.clientHeight || high, other = w !== wide || h !== high; wide = w; high = h; return other }
Object.defineProperty(window, 'innerWidth', { configurable: true, get: () => wide })
Object.defineProperty(window, 'innerHeight', { configurable: true, get: () => high })
addEventListener('resize', look)
new ResizeObserver(() => { if (look()) dispatchEvent(new Event('resize')) }).observe(root)

addEventListener('scroll', () => { if (scrollX || scrollY) scrollTo(0, 0) })
root.style.touchAction = 'pan-x pan-y'
addEventListener('gesturestart', e => e.preventDefault(), { passive: false })

if (navigator.maxTouchPoints > 1) {
  const writes = (t: EventTarget | null): t is HTMLElement => t instanceof HTMLElement && (t.isContentEditable || t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)
  let keyboard = false
  addEventListener('keydown', e => { if (e.isTrusted && !writes(e.target)) keyboard = true }, true)
  addEventListener('focusin', e => { if (keyboard && writes(e.target)) e.target.inputMode = 'none' }, true)
}

export {}
