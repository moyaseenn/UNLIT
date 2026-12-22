/**
 * Keeps the saving part of a version of the game as one small file, exactly as it is, so that
 * tests/play/old.test.ts can try for ever what happens when somebody opens that older version over a newer save.
 *
 *   node tools/watch/old-reader.mjs <the folder of that version> <its name>      → tests/play/old/<name>.mjs
 *
 * It's worth it whenever src/play has changed since the last one.
 */
import { join, resolve } from 'node:path'
import { rolldown } from 'rolldown'

const [folder = '.', name = 'today'] = process.argv.slice(2), root = new URL('../..', import.meta.url).pathname
const it = await rolldown({ input: resolve(folder, 'src/play/pack.ts'), logLevel: 'silent' })
const { output } = await it.write({ file: join(root, 'tests/play/old', `${name}.mjs`), format: 'esm', minify: true })
console.log(`tests/play/old/${name}.mjs, ${Math.round(output[0].code.length / 1000)} KB, with ${output[0].exports.join(', ')}`)
