# crop.py <out.jpg> <cols> <width of one> <x,y,w,h> <files...>: the same part of every picture, side by side
import sys
from PIL import Image, ImageDraw
out, cols, wide, box, *files = sys.argv[1:]
cols, wide = int(cols), int(wide); x, y, w, h = map(int, box.split(','))
tall = round(wide * h / w); rows = -(-len(files) // cols)
sheet = Image.new('RGB', (cols * wide, rows * tall), '#111'); d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').crop((x, y, x + w, y + h)).resize((wide, tall), Image.LANCZOS); p = (i % cols * wide, i // cols * tall)
    sheet.paste(im, p); d.text((p[0] + 4, p[1] + 3), f.split('/')[-1].split('.')[0][-6:], fill='#fff066')
sheet.save(out, quality=88)
