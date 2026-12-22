// What grows on the Radio Tower: salt grass at the two outer feet, one climber up the left post and over the bent bracket to the high ledge, a small bush on the shelf, a little moss at the bottom.
// Nothing grows over a ledge, a name, the door or a place where somebody stands, and the big quiet blue stays empty.
// One line in paint.ts is enough, the bench calls it last of all:      export { towerPlants as PLANTS } from './plants.ts'
// It has to come after the pieces and after MARKS. It puts its moss on first and its leaves after that, because a mark is thrown at the house from the front and would land on a leaf.
// The pot on the shelf takes the place of port-pot and port-leaf0 to 3, those go out of tower.ts then.
// About 1,530 triangles together, measured on the bench. What each plant costs stands behind its line.
type P2 = [number, number]; type P3 = [number, number, number]
/** the few words of the renderer's Make that it needs (unlit-try/engine/src/world/make.ts, plants.ts) */
interface Garden {
  mark(name: string, at: P2, o?: { size?: number; turn?: number; flip?: boolean; k?: number }): void
  tuft(at: P3, o?: { high?: number; wide?: number; lean?: number; blades?: number; thick?: number; ear?: boolean; dry?: boolean; seed?: number }): void
  crack(at: P3, o?: { size?: number; coins?: number; blades?: number; lean?: number; seed?: number }): void
  vine(path: (P2 | P3)[], o?: { rad?: number; size?: number; leaves?: number; hang?: number | { at: number; long: number; to?: number }[]; twin?: number; left?: P2 | P2[]; right?: P2 | P2[]; seed?: number }): void
  bush(at: P3, o?: { high?: number; pot?: number; leaves?: number; mat?: string; lean?: number; seed?: number }): void
}
export function towerPlants(m: Garden): void {
  // ---- moss: only at the two outer ends of the lowest beam, never in the middle
  m.mark('moss', [-3.55, 1.1], { size: 0.9 }); m.mark('moss2', [5.36, 1.19], { size: 0.6 }) // 94 and 39
  // ---- the climber: up behind the books, along the outer side of the left post, then over the bent bracket and along its arc to the high ledge. There it lets go and hangs down beside the cable.
  // Hard lines no leaf crosses: left of x -4.35 from y 3.4 on (the plug swings there), left of x -4.7 from y 5.4 on (only the cable hangs there, .3 m away), right of x -3.6 (the loudspeaker stays free)
  m.vine([[-4.62, 0.02, -0.2], [-4.5, 0.55, -0.1], [-4.22, 1.15], [-4.02, 1.75], [-3.98, 2.3], [-3.9, 2.8], [-3.88, 3.3], [-3.96, 3.8], [-3.96, 4.25], [-3.86, 4.7], [-3.74, 5.15], [-3.76, 5.6], [-3.9, 6.0], [-4.12, 6.32], [-4.36, 6.56]], { rad: 0.065, size: 1.15, leaves: 3.8, twin: 0.4, hang: [{ at: 1, long: 0.95, to: -0.4 }], left: [[-4.35, 3.4], [-4.7, 5.4]], right: [-3.6, 0], seed: 11 }) // 882
  // ---- grass: tall beside the books, low at the right foot, and round leaves out of a joint in the paving
  m.tuft([-4.86, 0, -0.05], { high: 1.25, lean: -0.55, ear: true, seed: 3 }) // 133
  m.tuft([4.9, 0, 0.56], { high: 0.66, lean: 0.2, blades: 7, thick: 2, seed: 8 }) // 112
  m.crack([5.62, 0, 0.3], { size: 0.85, coins: 4, blades: 0, seed: 5 }) // 54, not asked for: take this line out if the paving should stay bare
  m.tuft([-2.02, 0, -0.4], { high: 0.5, lean: 0.35, blades: 5, thick: 0, dry: false, seed: 4 }) // 43, behind the books
  // ---- the pot on the shelf
  m.bush([1.64, 4.28, 0.19], { high: 0.56, pot: 0.18, mat: 'cream', lean: -0.4, seed: 6 }) // 177
}
