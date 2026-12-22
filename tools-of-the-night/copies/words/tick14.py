p='.cache/all13.plan'; s=open(p).read()
parts=s.split('\n# ')
keep=[x for x in parts if x[:2] in ('b:','d:','e:','f:')]
OPEN="till 1800 document.querySelector('.says')?.showing?.()?.open >= 1\ntick 8\n"
out=[]
for x in keep:
    x=x.replace("till 2400 game.stage.glim.up\ntick 70\n","till 2400 game.stage.glim.up\n"+OPEN).replace("till 2400 game.stage.glim.up\ntick 80\n","till 2400 game.stage.glim.up\n"+OPEN)
    x=x.replace("tick 80\nshot e-hint","till 900 document.querySelector('.says')?.showing?.()?.open >= 1\ntick 8\nshot e-hint")
    x=x.replace("key w\ntick 100\n","key w\ntick 40\n"+OPEN)
    out.append(x)
# the first one has nothing to leave
first=out[0].split('\n'); i=[k for k,l in enumerate(first) if l.startswith('till 900 !game')][0]
out[0]='\n'.join([first[0],'tick 200']+first[i+1:])
open('.cache/all14.plan','w').write('# '+'\n# '.join(out))
