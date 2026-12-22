/** What the keys are called on this laptop. Two people who play together may have different ones. */
const mac = (): boolean => typeof navigator !== 'undefined' && /Mac|iP/.test(navigator.platform)

/** How it says "run it". */
export const runKey = (): string => (mac() ? '⌘+Enter' : 'Ctrl+Enter')

/** Texts say `Backspace`. On a Mac that key says delete, and on every other laptop a key that says Delete does something else. */
export const keyName = (word: string): string => (word === 'Backspace' && mac() ? 'delete' : word)
