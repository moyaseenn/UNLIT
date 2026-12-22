# python3 sheet2.py <out.png> <columns> <width of one> <picture> ...   pictures side by side with their names
import sys, os
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); fs = sys.argv[4:]; ims = []
for f in fs: im = Image.open(f).convert('RGB'); ims.append(im.resize((w, round(im.height * w / im.width)), Image.LANCZOS))
h = max(i.height for i in ims); s = Image.new('RGB', (cols * w, -(-len(ims) // cols) * h), 'white'); d = ImageDraw.Draw(s)
for k, (f, i) in enumerate(zip(fs, ims)): x, y = (k % cols) * w, (k // cols) * h; s.paste(i, (x, y)); d.rectangle([x, y, x + 8 * len(os.path.basename(f)[:-4]) + 6, y + 14], fill='white'); d.text((x + 3, y + 2), os.path.basename(f)[:-4], fill='black')
s.save(out); print(s.size)
