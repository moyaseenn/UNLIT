# sheet.py <folder> <out prefix> [columns] [width of one] [per sheet]      contact sheets, with the number of each picture
import sys, glob; from PIL import Image, ImageDraw
d,o=sys.argv[1:3]; c=int(sys.argv[3]) if len(sys.argv)>3 else 2; w=int(sys.argv[4]) if len(sys.argv)>4 else 1000; per=int(sys.argv[5]) if len(sys.argv)>5 else 6
f=sorted(glob.glob(d+'/*.png'))
for k in range(0,len(f),per):
    g=f[k:k+per]; ims=[Image.open(x).convert('RGB') for x in g]; h=round(ims[0].height*w/ims[0].width); r=-(-len(g)//c); S=Image.new('RGB',(c*w+(c-1)*6,r*h+(r-1)*6),(255,0,255))
    for i,im in enumerate(ims):
        t=im.resize((w,h),Image.LANCZOS); ImageDraw.Draw(t).text((8,8),g[i].split('/')[-1][:-4],fill=(255,255,255)); S.paste(t,((i%c)*(w+6),(i//c)*(h+6)))
    S.save(f'{o}{k//per}.png'); print(f'{o}{k//per}.png',S.size)
