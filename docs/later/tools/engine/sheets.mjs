import { existsSync } from 'node:fs'
/** The pictures under /assets/ come straight from this copy's folder */
export const sheets = p => p.route('**/assets/**', r => { const f = 'public' + new URL(r.request().url()).pathname; return existsSync(f) ? r.fulfill({ path: f }) : r.continue() })
