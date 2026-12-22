"""
Contact sheets and numbers for gray.mjs:  python3 tools/look/sheet.py <out folder>
Reads pictures/list.json. Brightness runs from 0 (black) to 100 (white), the
same scale as the table in docs/ART.md.
"""
import json, sys
from PIL import Image, ImageDraw, ImageFilter

out = sys.argv[1]
shots = json.load(open(f'{out}/pictures/list.json'))
RED, PAPER = (255, 70, 60), (16, 16, 18)
SMALL = 160                                    # as small as the eye test
numbers = []

def gray(shot):
    """The picture at 160 pixels, slightly blurred, and what leads in it."""
    im = Image.open(f"{out}/{shot['file']}").convert('L')
    k = SMALL / im.width
    im = im.resize((SMALL, round(im.height * k)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.7))
    if 'lamp' in shot:
        px, best, where, lamp = im.load(), 0, (0, 0), 0
        lx, ly = shot['lamp'][0] * k, shot['lamp'][1] * k
        mx, my, mr = (v * k for v in shot['moon'])
        for y in range(im.height):
            for x in range(im.width):
                d = ((x - lx) ** 2 + (y - ly) ** 2) ** .5
                if d < 5: lamp = max(lamp, px[x, y])
                elif d > 13 and (x - mx) ** 2 + (y - my) ** 2 > mr * mr and px[x, y] > best: best, where = px[x, y], (x, y)
        numbers.append({**shot, 'lantern': round(lamp / 2.55), 'next': round(best / 2.55), 'next at': [round(where[0] / k), round(where[1] / k)]})
    return im

def ticks(d, x, y, w, h, shot, k):
    """Two red marks on the frame, under and beside our character."""
    if 'x' not in shot: return
    cx, cy = x + shot['x'] * k, y + shot['y'] * k
    d.polygon([(cx, y + h + 1), (cx - 5, y + h + 9), (cx + 5, y + h + 9)], fill=RED)
    d.polygon([(x - 1, cy), (x - 9, cy - 5), (x - 9, cy + 5)], fill=RED)

def sheet(cells, cols, cw, ch, name, sharp):
    gap = 14
    rows = (len(cells) + cols - 1) // cols
    page = Image.new('RGB', (cols * (cw + gap) + gap, rows * (ch + gap + 12) + gap), PAPER)
    d = ImageDraw.Draw(page)
    for i, (shot, im) in enumerate(cells):
        x, y = gap + (i % cols) * (cw + gap), gap + (i // cols) * (ch + gap + 12)
        page.paste(im.convert('RGB').resize((cw, ch), Image.NEAREST if sharp else Image.LANCZOS), (x, y))
        d.text((x, y + ch + 1), shot['name'], fill=(190, 190, 190))
        if sharp: ticks(d, x, y, cw, ch, shot, cw / 1280)
    page.save(f'{out}/{name}', quality=90)

ratio = Image.open(f"{out}/{shots[0]['file']}")
ratio = ratio.height / ratio.width
cols = min(8, len(shots))
sheet([(s, gray(s)) for s in shots], cols, SMALL * 2, round(SMALL * 2 * ratio), 'gray.jpg', True)
for n in range(0, len(shots), 20):
    part = shots[n:n + 20]
    sheet([(s, Image.open(f"{out}/{s['file']}")) for s in part], min(4, len(part)), 620, round(620 * ratio), f'colour-{n // 20 + 1}.jpg', False)
json.dump(numbers, open(f'{out}/numbers.json', 'w'), indent=1)

def say(title, some, show):
    print(f"{title}: {len(some)} of {len(numbers)}" + (' | ' + ', '.join(show(n) for n in some[:40]) if some else ''))
print(f"{len(shots)} pictures, {out}/gray.jpg and colour-1.jpg …")
if numbers:
    tall = sorted(n['tall'] for n in numbers)
    print(f"our character is {tall[0]} to {tall[-1]} percent of the picture tall, usually {tall[len(tall) // 2]}")
    say('something stands in front of them', [n for n in numbers if n['seen'] < 93], lambda n: f"{n['name']} ({n['seen']}% seen)")
    say('something is brighter than the lantern', [n for n in numbers if n['next'] >= n['lantern']], lambda n: f"{n['name']} ({n['lantern']} < {n['next']} at {n['next at'][0]},{n['next at'][1]})")
    say('bright or busy behind their head', [n for n in numbers if n['behind'] > 34 or n['busy'] > 14], lambda n: f"{n['name']} ({n['behind']:.0f} ±{n['busy']:.0f})")
