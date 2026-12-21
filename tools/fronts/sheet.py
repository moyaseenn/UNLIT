# python3 tools/fronts/sheet.py out.png cols width file...   a contact sheet of pictures
import sys
from PIL import Image, ImageDraw
out, cols, width, *files = sys.argv[1:]
cols, width = int(cols), int(width)
ims = [Image.open(f).convert('RGB') for f in files]
h = round(ims[0].height * width / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * width, rows * h))
for i, im in enumerate(ims):
    im = im.resize((width, h), Image.LANCZOS)
    ImageDraw.Draw(im).text((6, 4), str(i), fill='white')
    sheet.paste(im, ((i % cols) * width, (i // cols) * h))
sheet.save(out)
