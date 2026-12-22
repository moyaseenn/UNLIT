# many pictures of one film, each cut to the same part, side by side: python3 -I .cache/cuts.py <out.jpg> <cols> <width of one> <x,y,w,h> <files…>
import sys
from PIL import Image
out,cols,wide,box,*files=sys.argv[1:]; cols=int(cols); wide=int(wide); x,y,w,h=map(int,box.split(','))
high=round(wide*h/w); rows=-(-len(files)//cols); s=Image.new('RGB',(cols*wide+(cols-1)*4,rows*high+(rows-1)*4),(255,0,255))
for i,f in enumerate(files): s.paste(Image.open(f).convert('RGB').crop((x,y,x+w,y+h)).resize((wide,high),Image.LANCZOS),((i%cols)*(wide+4),(i//cols)*(high+4)))
s.save(out,quality=88)
