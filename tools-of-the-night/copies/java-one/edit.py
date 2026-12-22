"""Changes parts of a place file without touching the rest. `House('66-x')`, then .set('floor0', 'job', ...), .drop(...), .task(...), .save()."""
import json, re
STEPS = ['floor0', 'floor1', 'floor2', 'beacon', 'return0', 'return1', 'return2']

def q(s):
    """A string the way the place files write it."""
    return "'" + s.replace('\\', '\\\\').replace("'", "\\'").replace('\n', '\\n') + "'"

def lit(v, pad=0):
    sp = ' ' * pad
    if v is None: return 'null'
    if v is True or v is False: return str(v).lower()
    if isinstance(v, str): return q(v)
    if isinstance(v, (int, float)): return repr(v)
    if isinstance(v, Raw): return v.s
    if isinstance(v, list):
        flat = '[' + ', '.join(lit(x) for x in v) + ']'
        if len(flat) < 150 and '\n' not in flat: return flat
        return '[\n' + ''.join(f'{sp}  {lit(x, pad + 2)},\n' for x in v) + sp + ']'
    flat = '{ ' + ', '.join(f'{key(k)}: {lit(x)}' for k, x in v.items()) + ' }'
    if len(flat) < 170 and '\n' not in flat: return flat
    return '{\n' + ''.join(f'{sp}  {key(k)}: {lit(x, pad + 2)},\n' for k, x in v.items()) + sp + '}'

key = lambda k: k if re.match(r'^[A-Za-z_]\w*$', k) else q(k)

class Raw:
    def __init__(self, s): self.s = s

def skip(s, i):
    """i is at a quote: the place behind its end."""
    c = s[i]; i += 1
    while s[i] != c: i += 2 if s[i] == '\\' else 1
    return i + 1

def close(s, i):
    """i is at an opening bracket: the place behind the one that closes it."""
    deep = 0
    while True:
        c = s[i]
        if c in '\'"`': i = skip(s, i); continue
        if s.startswith('//', i): i = s.index('\n', i); continue
        if c in '([{': deep += 1
        if c in ')]}':
            deep -= 1
            if not deep: return i + 1
        i += 1

def fields(s, a):
    """The keys of the object that opens at a: name -> (begin of key, begin of value, end of value)."""
    out, i, end = {}, a + 1, close(s, a) - 1
    while i < end:
        if s[i] in ' \n,\t': i += 1; continue
        if s.startswith('//', i): i = s.index('\n', i); continue
        m = re.compile(r'([A-Za-z_]\w*|\'[^\']*\'|"[^"]*"):\s*').match(s, i)
        assert m, s[i:i + 60]
        v = j = m.end()
        while j < end and s[j] != ',':
            j = skip(s, j) if s[j] in '\'"`' else close(s, j) if s[j] in '([{' else j + 1
        out[m.group(1).strip('\'"')] = (i, v, j if s[j - 1] not in ' \n' else len(s[:j].rstrip()))
        i = j
    return out

class House:
    def __init__(self, id):
        self.id, self.p = id, f'src/content/town/places/{id}.ts'
        self.s = open(self.p).read()
    def top(self): return self.s.index('{', self.s.index('export const place'))
    def at(self, step):
        f = fields(self.s, self.top())
        if step == 'house': return self.top()
        if step == 'beacon': return f['beacon'][1]
        a = f['floors' if step.startswith('floor') else 'returns'][1]
        i, k = a + 1, int(step[-1])
        while True:
            while self.s[i] in ' \n,\t': i += 1
            if not k: return i
            i = close(self.s, i); k -= 1
    def get(self, step, name):
        f = fields(self.s, self.at(step)).get(name)
        return self.s[f[1]:f[2]] if f else None
    def set(self, step, name, v, before='done'):
        a = self.at(step); f = fields(self.s, a)
        pad = len(re.search(r'\n( *)[^\n]*$', self.s[:f[next(iter(f))][0]] + 'x').group(1))
        text = lit(v, pad)
        if name in f: self.s = self.s[:f[name][1]] + text + self.s[f[name][2]:]
        else:
            i = f[before][0]
            self.s = self.s[:i] + f'{name}: {text},\n' + ' ' * pad + self.s[i:]
        return self
    def drop(self, step, name):
        f = fields(self.s, self.at(step))
        if name in f:
            a, _, b = f[name]
            b = re.compile(r',?\s*').match(self.s, b).end()
            self.s = self.s[:a] + self.s[b:]
        return self
    def task(self, step, mode, checks, answers, wrong, starter=None, frame=None, **more):
        """checks: (setup or None, call or None, want). wrong: (code, slip)."""
        t = {'mode': mode}
        if frame: t['frame'] = frame
        if starter: t['starter'] = starter
        t['checks'] = [{k: v for k, v in zip(('setup', 'call'), c[:2]) if v is not None} | {'want': c[2]} for c in checks]
        t['answers'] = answers
        t['wrong'] = [{'code': c, 'slip': w} for c, w in wrong]
        return self.set(step, 'task', t | more)
    def pic(self, step, picture=None, small=None):
        for n, v in (('picture', picture), ('openPicture', small)):
            if v: self.set(step, n, Raw(v))
        return self
    def save(self):
        open(self.p, 'w').write(self.s)
        print(self.id, 'written')
