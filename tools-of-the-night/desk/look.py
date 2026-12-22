# looking only: hers, ours and both sets of dark lines for one part of the picture.  look.py <ours.png> <out.png> x0 y0 x1 y1 [zoom] [step]
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from skimage import color
import glob
ours, out, x0, y0, x1, y1 = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:7]); z = float(sys.argv[7]) if len(sys.argv) > 7 else 3; step = int(sys.argv[8]) if len(sys.argv) > 8 else 20
h = Image.open('/Users/yaseenmo/Developer/unlit/docs/pictures/teapot-10-close-up-door-and-spout.webp').convert('RGB'); o = Image.open(ours).convert('RGB')
font = ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', 13)
def dark(im):
    L = color.rgb2lab(np.asarray(im) / 255.)[..., 0]; return (nd.grey_closing(L, size=(17, 17)) - L > 22) & (L < 34)
def cut(im):
    c = im.crop((x0, y0, x1, y1)); c = c.resize((int(c.width * z), int(c.height * z)), Image.LANCZOS).convert('RGBA'); g = Image.new('RGBA', c.size, (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    for x in range((x0 // step + 1) * step, x1, step): d.line([((x - x0) * z, 0), ((x - x0) * z, c.size[1])], fill=(255, 255, 255, 40)); d.text(((x - x0) * z + 2, 1), str(x), fill=(255, 255, 0, 255), font=font, stroke_width=2, stroke_fill=(0, 0, 0, 200))
    for y in range((y0 // step + 1) * step, y1, step): d.line([(0, (y - y0) * z), (c.size[0], (y - y0) * z)], fill=(255, 255, 255, 40)); d.text((2, (y - y0) * z + 1), str(y), fill=(255, 255, 0, 255), font=font, stroke_width=2, stroke_fill=(0, 0, 0, 200))
    return Image.alpha_composite(c, g).convert('RGB')
a, b = dark(h), dark(o); m = np.full((*a.shape, 3), 255, np.uint8); m[a & ~b] = (235, 40, 40); m[b & ~a] = (40, 90, 245); m[a & b] = 0
parts = [cut(h), cut(o), cut(Image.fromarray(m))]; w, hh = parts[0].size
if '-nolines' in sys.argv: parts = parts[:2]
if w > hh * 1.3: im = Image.new('RGB', (w, (hh + 6) * len(parts)), 'white'); [im.paste(p, (0, i * (hh + 6))) for i, p in enumerate(parts)]
else: im = Image.new('RGB', ((w + 6) * len(parts), hh), 'white'); [im.paste(p, (i * (w + 6), 0)) for i, p in enumerate(parts)]
im.save(out); print(im.size)
