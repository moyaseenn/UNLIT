/** A page with nothing on it but the Git engine, for browsers.ts to drive. */
import { git, lampsOf } from '../../../src/engine/git'

const lab = { git, lampsOf }
Object.assign(window, lab)

declare global {
  interface Window extends Readonly<typeof lab> {}
}
