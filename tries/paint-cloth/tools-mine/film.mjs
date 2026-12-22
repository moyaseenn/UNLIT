// Steps through a film in the browser and keeps a sheet of small pictures, to study how something really moves. Only for looking: nothing is saved but the pictures of the screen, nothing of it goes into the game.
//   node tools-mine/film.mjs <out.png> <youtube id> <from s> <to s> <step s> [columns=8] [wide=240] [crop=x,y,w,h in parts of the picture]
import { chromium } from 'playwright'
import { mkdtempSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const [out, id, from, to, step, ...more] = process.argv.slice(2), o = Object.fromEntries(more.map(a => a.split('='))), cols = +(o.columns ?? 8), wide = +(o.wide ?? 240), dir = mkdtempSync('/private/tmp/claude-501/s/257038339302/scratchpad/film-')
const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] }), p = await (await b.newContext({ viewport: { width: 1280, height: 760 }, locale: 'en-US' })).newPage()
try {
  await p.goto('https://www.youtube.com/watch?v=' + id, { waitUntil: 'domcontentloaded', timeout: 40000 }); await p.waitForSelector('video', { timeout: 20000 })
  // wait until a real film plays and not something in front of it
  for (let i = 0; i < 60; i++) { const s = await p.evaluate(() => { const v = document.querySelector('video'), ad = !!document.querySelector('.ad-showing'); document.querySelector('.ytp-skip-ad-button, .ytp-ad-skip-button-modern')?.click(); if (v?.paused) v.play().catch(() => {}); return { ad, t: v?.currentTime ?? 0, d: v?.duration ?? 0, w: v?.videoWidth ?? 0 } }); if (!s.ad && s.w && s.t > 0.2) break; await p.waitForTimeout(700) }
  const info = await p.evaluate(() => { const v = document.querySelector('video'); v.pause(); return { d: v.duration, w: v.videoWidth, h: v.videoHeight, title: document.title } }); console.log(JSON.stringify(info))
  // the film alone on the page, as big as it goes
  await p.addStyleTag({ content: 'video{position:fixed!important;left:0!important;top:0!important;width:1280px!important;height:720px!important;z-index:99999!important;object-fit:contain!important;background:#000} .ytp-chrome-top,.ytp-chrome-bottom,.ytp-gradient-top,.ytp-gradient-bottom,.ytp-ce-element,.ytp-pause-overlay{display:none!important}' })
  await p.evaluate(() => { const v = document.querySelector('video'); document.body.appendChild(v); v.pause() })
  let n = 0; for (let t = +from; t <= Math.min(+to, info.d) + 1e-6; t += +step) { await p.evaluate(t => new Promise(r => { const v = document.querySelector('video'); v.addEventListener('seeked', () => setTimeout(r, 60), { once: true }); v.currentTime = t; setTimeout(r, 4000) }), t); await p.screenshot({ path: `${dir}/${String(n++).padStart(3, '0')}.png`, clip: { x: 0, y: 0, width: 1280, height: 720 } }) }
  execFileSync('python3', ['-c', `
import sys,glob
from PIL import Image,ImageDraw
fs=sorted(glob.glob('${dir}/*.png')); cols=${cols}; W=${wide}; crop=${o.crop ? `[${o.crop}]` : 'None'}
ims=[]
for f in fs:
    im=Image.open(f).convert('RGB')
    if crop: im=im.crop((int(crop[0]*1280),int(crop[1]*720),int((crop[0]+crop[2])*1280),int((crop[1]+crop[3])*720)))
    ims.append(im.resize((W,round(im.height*W/im.width)),Image.LANCZOS))
H=ims[0].height; s=Image.new('RGB',(cols*(W+4),((len(ims)+cols-1)//cols)*(H+4)),'white')
for i,im in enumerate(ims):
    d=ImageDraw.Draw(im); d.text((4,3),'%.2f'%(${from}+i*${step}),fill=(255,255,0)); s.paste(im,((i%cols)*(W+4),(i//cols)*(H+4)))
s.save('${out}'); print(s.size,len(ims))`], { stdio: 'inherit' })
} catch (e) { console.log('failed', String(e).slice(0, 300)) }
await b.close()
