# Everything that was ever committed, on every branch: pictures, films, fonts, sounds, models, big files, and anything that looks like a key or a password.
import subprocess, re, collections, sys
R='/Users/yaseenmo/Developer/unlit'
def git(*a, **k): return subprocess.run(['git','-C',R,*a],capture_output=True,**k).stdout
names=collections.defaultdict(set)
for l in git('rev-list','--objects','--all','--reflog').decode('utf8','replace').splitlines():
    h,_,p=l.partition(' ')
    if p: names[h].add(p)
info=subprocess.run(['git','-C',R,'cat-file','--batch-check=%(objectname) %(objecttype) %(objectsize)'],input='\n'.join(names).encode(),capture_output=True).stdout.decode().splitlines()
size={}; 
for l in info:
    h,t,s=l.split(); 
    if t=='blob': size[h]=int(s)
media=re.compile(r'\.(png|jpe?g|webp|gif|avif|heic|bmp|tiff?|svg|mp4|mov|webm|mp3|wav|ogg|m4a|flac|ttf|otf|woff2?|glb|gltf|fbx|obj|blend|psd|pdf|zip|gz|tar|wasm|ico)$',re.I)
m=[(sorted(names[h])[0],s,h) for h,s in size.items() if any(media.search(p) for p in names[h])]
print('blobs',len(size),'total MB',round(sum(size.values())/1e6,1),'media',len(m),'MB',round(sum(x[1] for x in m)/1e6,1))
by=collections.Counter(); bs=collections.Counter()
for p,s,h in m:
    k='/'.join(p.split('/')[:3])+' .'+p.rsplit('.',1)[-1].lower(); by[k]+=1; bs[k]+=s
for k,n in by.most_common(70): print(f'{n:5} {bs[k]/1e6:8.1f} MB  {k}')
print('--- biggest'); 
for p,s,h in sorted(((sorted(names[h])[0],s,h) for h,s in size.items()),key=lambda x:-x[1])[:14]: print(f'{s/1e6:8.1f} MB  {p}')
pat=re.compile(rb'(AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_\-]{24,}|xox[abprs]-[A-Za-z0-9-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY|AIza[0-9A-Za-z_\-]{35}|eyJ[A-Za-z0-9_\-]{20,}\.eyJ[A-Za-z0-9_\-]{20,}|(?:password|passwd|secret|api[_-]?key|access[_-]?token|client[_-]?secret)["\']?\s*[:=]\s*["\'][^"\'\s]{8,}["\'])',re.I)
mail=re.compile(rb'[A-Za-z0-9._%+-]+@(?:icloud|gmail|drake|outlook|hotmail|yahoo|me)\.[a-z]{2,}',re.I)
hs=[h for h,s in size.items() if s<60_000_000 and not any(media.search(p) for p in names[h])]
p=subprocess.Popen(['git','-C',R,'cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
import threading
threading.Thread(target=lambda:(p.stdin.write('\n'.join(hs).encode()+b'\n'),p.stdin.close()),daemon=True).start()
keys=collections.defaultdict(set); mails=collections.defaultdict(set)
for _ in hs:
    head=p.stdout.readline().split(); n=int(head[2]); d=p.stdout.read(n+1)
    for x in pat.findall(d): keys[x[:60]].add(sorted(names[head[0].decode()])[0])
    for x in mail.findall(d): mails[x].add(sorted(names[head[0].decode()])[0])
print('--- looks like a key or a password:',len(keys))
for k,v in list(keys.items())[:40]: print('  ',k[:12],'...',len(k),'letters',sorted(v)[:3])
print('--- mail addresses:',{k.decode()[:3]+'...@'+k.decode().split('@')[1]:sorted(v)[:3] for k,v in list(mails.items())[:20]})
