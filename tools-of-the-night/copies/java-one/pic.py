"""python3 .cache/pic.py <file.json> : {"66-x": {"floor0": ["{ as: ... }", "{ as: ... } for the small game"], "beacon": ["..."]}}. Writes the picture lines in front of `done:`, over old ones."""
import json, re, sys
STEPS = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2']
for id, steps in json.load(open(sys.argv[1])).items():
    p = f'src/content/town/places/{id}.ts'
    s = open(p).read()
    at = [m for m in re.finditer(r'\n(      |    )done: ', s)]
    if len(at) != 7: print('NOT DONE', id, len(at), 'done lines'); continue
    for k in range(6, -1, -1):
        new = steps.get(STEPS[k])
        if new is None: continue
        a = at[k - 1].end() if k else 0
        b, pad = at[k].start(), at[k].group(1)
        part = re.sub(r'\n\s+(picture|openPicture): \{[^\n]*\},(?=\n|$)', '', s[a:b])
        lines = [f'\n{pad}{n}: {v},' for n, v in zip(['picture', 'openPicture'], [new] if isinstance(new, str) else new) if v]
        s = s[:a] + part + ''.join(lines) + s[b:]
    open(p, 'w').write(s)
    print(id, 'done')
