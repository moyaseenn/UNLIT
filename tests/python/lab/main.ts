/** A page with nothing on it but the Python engine, for the scripts next door to drive. */
import { python } from '../../../src/engine/python'
import { sameScreen } from '../../../src/engine/python/compare'
import { auditDemo, auditRun, auditWatch } from './audit'

const lab = { python, sameScreen, auditDemo, auditRun, auditWatch }
Object.assign(window, lab)

declare global {
  interface Window extends Readonly<typeof lab> {}
}
