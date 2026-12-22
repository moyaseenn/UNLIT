import sys
from PIL import Image, ImageDraw
out, cols, w, *files = sys.argv[1:]; cols, w = int(cols), int(w); ims = [Image.open(f).convert('RGB') for f in files]; h = int(w * ims[0].height / ims[0].width); rows = -(-len(ims) // cols)
s = Image.new('RGB', (cols * w, rows * h)); d = ImageDraw.Draw(s)
for i, im in enumerate(ims): x, y = i % cols * w, i // cols * h; s.paste(im.resize((w, h), Image.LANCZOS), (x, y)); d.text((x + 4, y + 3), files[i][-6:-4], fill=(255, 255, 0))
s.save(out)
