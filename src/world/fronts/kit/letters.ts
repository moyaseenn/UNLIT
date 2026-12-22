// How wide the town's lettering ("Unlit Sign") is, so any board can be cut to its name before a letter is drawn. Used by the shops (house.ts) and by the boards of the harbour (board.ts).
/** how far each letter moves the pen on, in ems */
const WIDE_OF: Record<string, number> = { A: 0.67, B: 0.635, C: 0.61, D: 0.707, E: 0.568, F: 0.528, G: 0.661, H: 0.726, I: 0.336, J: 0.327, K: 0.7, L: 0.549, M: 0.889, N: 0.736, O: 0.709, P: 0.618, Q: 0.709, R: 0.692, S: 0.551, T: 0.594, U: 0.726, V: 0.669, W: 1.038, X: 0.643, Y: 0.636, Z: 0.556, a: 0.428, b: 0.504, c: 0.434, d: 0.522, e: 0.451, f: 0.31, g: 0.475, h: 0.512, i: 0.271, j: 0.234, k: 0.518, l: 0.247, m: 0.778, n: 0.521, o: 0.485, p: 0.511, q: 0.507, r: 0.392, s: 0.385, t: 0.338, u: 0.522, v: 0.474, w: 0.741, x: 0.464, y: 0.475, z: 0.403, ' ': 0.17, "'": 0.1, '&': 0.73, '-': 0.375, '.': 0.221 }
/** how long a name is when its capitals are this high */
export const longOf = (name: string, size: number): number => [...name].reduce((a, c) => a + (WIDE_OF[c] ?? 0.5), 0) * (size / 0.62)
/** the deep purple every name of Saltwick is painted on */
export const NAME_BOARD = '#33264a'
