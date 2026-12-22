// How many steps a second somebody of our two's size (1.25 m) makes, and how long one is. The legs (world/life/person/gait.ts) and the sound of the boots (move/body.ts) both count with it, so every step is heard when it's seen.
// Measured people: walking, steps get longer and quicker together, up to about 2.6 a second. Running, grown-ups make about three and a half in every second. A child's legs are short, so it has to make more of them: up to four and a half (docs/research/real/runner.md).

const walk = (v: number): number => 2.45 * v ** 0.4, run = (v: number): number => 2.95 + 0.25 * v
const change = (v: number): number => { const t = Math.min(1, Math.max(0, v - 1.6)); return t * t * (3 - 2 * t) }
/** steps a second at this speed (metres a second) */
export const cadence = (v: number): number => walk(v) + (run(v) - walk(v)) * change(v)
/** metres from one step to the next */
export const stepLength = (v: number): number => (v < 0.05 ? 0.12 : v / cadence(v))
/** Nobody starts with a long step: the first ones are short and quick, until they've run two metres. How much of a whole step they are, ran: metres since they stood */
export const startStep = (ran: number, v: number): number => { const t = Math.min(1, Math.max(0, (2.6 - ran) / 2.3)); return 1 - 0.42 * t * t * (3 - 2 * t) * change(v) }
