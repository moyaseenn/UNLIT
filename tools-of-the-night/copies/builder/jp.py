import sys
from PIL import Image
pre,out,names,cols,w=sys.argv[1],sys.argv[2],sys.argv[3].split(','),int(sys.argv[4]),int(sys.argv[5])
a=[Image.open(f'{pre}-{n}.png').convert('RGB') for n in names]
a=[i.resize((w,round(i.height*w/i.width)),Image.BILINEAR) for i in a]; h=a[0].height; r=-(-len(a)//cols)
W=Image.new('RGB',(cols*w,r*h))
for k,i in enumerate(a): W.paste(i,((k%cols)*w,(k//cols)*h))
W.save(out,quality=86)
