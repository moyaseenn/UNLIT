# a zoomed crop with a ruler in picture dots: python3 grid.py out.png scale step file x0 y0 x1 y1
import sys
from PIL import Image, ImageDraw
out, k, st, f, x0, y0, x1, y1 = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), sys.argv[4], *map(int, sys.argv[5:9])
im = Image.open(f).convert('RGB').crop((x0, y0, x1, y1)); im = im.resize((round(im.width*k), round(im.height*k)), Image.LANCZOS); d = ImageDraw.Draw(im, 'RGBA')
for x in range((x0//st+1)*st, x1, st):
    X = (x-x0)*k; d.line([(X,0),(X,im.height)], fill=(255,0,0,110 if x%(st*5) else 220)); 
    if x%(st*2)==0: d.text((X+2,2), str(x), fill=(200,0,0,255))
for y in range((y0//st+1)*st, y1, st):
    Y = (y-y0)*k; d.line([(0,Y),(im.width,Y)], fill=(0,0,255,110 if y%(st*5) else 220)); 
    if y%(st*2)==0: d.text((2,Y+2), str(y), fill=(0,0,200,255))
im.save(out); print(im.size)
