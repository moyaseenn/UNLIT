import { chromium } from 'playwright'
const t0 = Date.now(), b = await chromium.launch(), t1 = Date.now(), p = await b.newPage(); await p.setContent('<b>hi</b>'); await p.waitForTimeout(4000); await b.close(); console.log(process.argv[2], 'waited', ((t1 - t0) / 1000).toFixed(1), 's, done', ((Date.now() - t0) / 1000).toFixed(1), 's')
