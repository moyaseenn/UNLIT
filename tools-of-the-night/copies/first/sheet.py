# python3 .cache/sheet.py <out.jpg> <cols> <width of one> <files...>   a contact sheet, each picture with its file name
import sys
from PIL import Image, ImageDraw, ImageFont
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); files = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]
h = max(int(i.height * w / i.width) for i in ims); rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (cols * w, rows * h), (20, 20, 20)); d = ImageDraw.Draw(s)
try: f = ImageFont.truetype('/System/Library/Fonts/Helvetica.ttc', max(12, w // 26))
except Exception: f = None
for k, (i, n) in enumerate(zip(ims, files)):
    x, y = k % cols * w, k // cols * h; s.paste(i.resize((w, int(i.height * w / i.width)), Image.LANCZOS), (x, y))
    t = n.split('/')[-1].rsplit('.', 1)[0]; d.rectangle([x, y, x + 8 + w // 26 * len(t) * .62, y + w // 18], fill=(0, 0, 0)); d.text((x + 4, y + 2), t, fill=(255, 230, 120), font=f)
s.save(out, quality=86)
