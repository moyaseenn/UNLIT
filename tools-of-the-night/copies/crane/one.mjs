// One browser for several of my tools, one after the other, so they take only one place in the line.
import { chromium } from 'playwright'
let b
export const browser = async () => (b ??= await chromium.launch({ args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }))
export const done = async () => { if (globalThis.KEEP) return; await b?.close(); b = undefined }
