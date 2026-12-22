/** The other screens gray.mjs knows by name: which page, and what to do there before the picture is taken. */
export const SCREENS = {
  code: { page: '/?film&at=65-strings', go: p => play(p, 6) },
}
/** Let the game run for some seconds, clocks on the page included. */
async function play(p, seconds) { for (let i = 0; i < seconds * 30; i++) { await p.evaluate(() => { window.tick(1 / 60); window.tick(1 / 60) }); await p.waitForTimeout(12) } }
