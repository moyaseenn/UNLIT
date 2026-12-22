/**
 * Import this before pyodide.
 *
 * An inlined worker is a classic script, and Pyodide refuses to start in one,
 * because its loader wants to import a module. Ours never does (boot.ts hands it
 * everything), so the refusal is pointless here. Pyodide recognises a classic
 * worker by a call of importScripts that works. This makes it fail.
 */
const scope = globalThis as { importScripts?: () => void }

if (scope.importScripts) {
  scope.importScripts = () => {
    throw new Error('nothing is loaded from outside')
  }
}

export {}
