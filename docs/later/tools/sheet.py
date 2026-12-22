"""python3 .cache/sheet.py out.jpg 66-indices-1 [cols] [width]: all pictures of one floor side by side, in order."""
from PIL import Image, ImageDraw
import glob, sys, os
base = os.path.join(os.path.dirname(__file__), 'deep/walk/pictures')
out, name = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
w = int(sys.argv[4]) if len(sys.argv) > 4 else 760
fs = sorted(glob.glob(f'{base}/{name}*.jpg'))
fs = [f for f in fs if f.split('-')[-1][0].isdigit()]
lo, hi = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (0, 99)
fs = fs[lo:hi]
h = w * 768 // 1366
W = Image.new('RGB', (w * cols, h * ((len(fs) + cols - 1) // cols)))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS)
    ImageDraw.Draw(im).text((4, h - 14), os.path.basename(f), fill=(255, 255, 0))
    W.paste(im, ((i % cols) * w, (i // cols) * h))
W.save(out, quality=84)
print(len(fs), W.size)
