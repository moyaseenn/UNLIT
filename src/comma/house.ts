/** Every text inside a place of the game, a task or a list of them: what somebody can have read there and copied. */
export function textsIn(thing: unknown): string[] {
  if (typeof thing === 'string') return [thing]
  return thing && typeof thing === 'object' ? Object.values(thing).flatMap(textsIn) : []
}
