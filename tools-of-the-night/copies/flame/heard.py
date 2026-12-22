# python3 .cache/heard.py <folder with *-heard.json> <house> [floor]: what my recorder saw, and a sheet of its pictures for each floor
import sys, json, base64, io, os
from PIL import Image, ImageDraw
folder, house = sys.argv[1:3]; only = int(sys.argv[3]) if len(sys.argv) > 3 and sys.argv[3] != '0' else None; near = len(sys.argv) > 4  # a fourth word: the board up close; then from and to in seconds
T0, T1 = (float(sys.argv[5]), float(sys.argv[6])) if len(sys.argv) > 6 else (0, 1e9)
h = json.load(open(f'{folder}/{house}-heard.json'))
print(house, 'pictures', len(h['shots']), 'counts', json.dumps(h['count'], ensure_ascii=False))
for w in h['wrong'][:40]: print('  floor', w['f'], w['t'], w['what'], '|', w['more'])
for f in sorted({s['f'] for s in h['shots']}):
    if only and f != only: continue
    S = [s for s in h['shots'] if s['f'] == f and T0 <= s['t'] / 1000 <= T1 and (not near or s.get('near'))]
    if not S: continue
    key = 'near' if near else 'img'
    cols = 5 if near else 6; im0 = Image.open(io.BytesIO(base64.b64decode(S[0][key].split(',')[1]))); w = 400 if near else 334; hh = round(im0.height * w / im0.width)
    # at most 60 on one sheet
    step = max(1, -(-len(S) // 60)); T = [s for i, s in enumerate(S) if i % step == 0 or s['why']]
    rows = -(-len(T) // cols); sheet = Image.new('RGB', (cols * (w + 3), rows * (hh + 3)))
    for i, s in enumerate(T):
        im = Image.open(io.BytesIO(base64.b64decode(s[key].split(',')[1]))).resize((w, hh)); d = ImageDraw.Draw(im); d.text((3, 2), f"{s['t']/1000:.1f} {s['is']} {s['why'][:40]}", fill=(255, 255, 0) if not s['why'] else (255, 90, 90)); sheet.paste(im, ((i % cols) * (w + 3), (i // cols) * (hh + 3)))
    out = f"{folder}/{house}-{f}{'-near' if near else ''}.jpg"; sheet.save(out, quality=82); print(out, sheet.size, len(S))
