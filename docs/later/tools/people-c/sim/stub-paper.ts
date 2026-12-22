export const sheetOf = () => null
export const onSheet = (p: any, x: number, y: number) => [p.at[0] + (x - p.from[0]) * p.k, p.at[1] + (p.from[1] - y) * p.k]
export interface Place { at: number[]; from: number[]; k: number; size: number[] }
