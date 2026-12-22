import sys,colorsys
from PIL import Image
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGB').resize((300,169),Image.LANCZOS); d=list(im.getdata()); n=len(d)
    l=[.2126*r+.7152*g+.0722*b for r,g,b in d]; m=sum(l)/n; sd=(sum((x-m)**2 for x in l)/n)**.5
    S=sum((max(p)-min(p))/max(p) if max(p) else 0 for p in d)/n
    h=[0]*12
    for r,g,b in d:
        M,k=max(r,g,b),min(r,g,b)
        if M-k>20: h[int(colorsys.rgb_to_hsv(r/255,g/255,b/255)[0]*12)%12]+=1
    t=sorted(((round(100*v/n),i*30) for i,v in enumerate(h)),reverse=True)[:3]
    print(f.split('/')[-1],'L%d sd%d S%d hi%d lo%d'%(m,sd,S*100,100*sum(x>200 for x in l)/n,100*sum(x<40 for x in l)/n),t)
