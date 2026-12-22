/**
 * The page the browser tests open from the disk: the real save code and nothing
 * else. It opens the save the way the game does, with the options a test left in
 * `window.options` before the page loaded.
 */
import * as code from '../../src/play/code'
import * as pack from '../../src/play/pack'
import * as progress from '../../src/play/progress'
import * as records from '../../src/play/records'
import { download } from '../../src/play/file'
import { openKeeper, WORDS, type Keeper, type KeeperOptions, type Trouble } from '../../src/play/save'
import { CITY } from '../../src/play/streets'
import { canon, playedSave, randomPlay, rngFrom } from './random'

export const kit = { ...code, ...pack, ...progress, ...records, CITY, WORDS, canon, download, openKeeper, playedSave, randomPlay, rngFrom }

declare global {
  interface Window {
    options?: KeeperOptions
    kit: typeof kit
    keeper: Keeper
    /** how long opening the save took */
    took: number
    troubles: Trouble[]
    ready: Promise<void>
  }
}

window.kit = kit
window.troubles = []
const start = performance.now()
window.ready = openKeeper(window.options).then(keeper => {
  window.took = performance.now() - start
  window.keeper = keeper
  keeper.onTrouble(trouble => window.troubles.push(trouble))
})
