"""python3 .cache/patch.py <file.json> : [[house, old, new, times?], ...], every old has to be there exactly that often."""
import json, sys
for id, old, new, *n in json.load(open(sys.argv[1])):
    p = f'src/content/town/places/{id}.ts'
    s = open(p).read()
    want = n[0] if n else 1
    if s.count(old) != want: print('NOT DONE', id, s.count(old), 'times:', old[:90].replace('\n', ' / ')); continue
    open(p, 'w').write(s.replace(old, new))
