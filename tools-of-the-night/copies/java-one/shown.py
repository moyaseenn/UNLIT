import ast, json, sys, builtins, re
road = json.load(open('.cache/road.json'))
only = [a for a in sys.argv[1:] if not a.startswith('--')]
B = set(dir(builtins))
def tree(code):
    for c in (code, code.rstrip() + '\n        pass\n', code.rstrip() + '\n    pass\n', 'def f():\n' + '\n'.join('    ' + l for l in code.split('\n'))):
        try: return ast.parse(c)
        except SyntaxError: pass
    return None
def feats(code):
    t = tree(code)
    if t is None: return None
    f = set(); defined = {n.name for n in ast.walk(t) if isinstance(n, (ast.FunctionDef, ast.ClassDef))}
    for n in ast.walk(t):
        k = type(n).__name__
        if isinstance(n, ast.Call):
            if isinstance(n.func, ast.Name) and n.func.id in B and n.func.id not in defined: f.add(n.func.id + '()' + ('' if n.args or n.keywords else ' empty') if n.func.id in ('set','list','dict') else n.func.id + '()')
            if isinstance(n.func, ast.Attribute) and n.func.attr not in defined: f.add('.' + n.func.attr + '(' + str(len(n.args)) + ')')
            for q in n.keywords: f.add('keyword ' + str(q.arg)) if isinstance(n.func, ast.Name) and n.func.id in B else None
            if any(isinstance(a, ast.Starred) for a in n.args): f.add('call with *')
        elif isinstance(n, (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp)):
            f.add(k + (' if' if n.generators[0].ifs else '') + (' two loops' if len(n.generators) > 1 else '')); f.add('comprehension')
        elif isinstance(n, ast.Slice):
            f.add('slice'); 
            if n.step: f.add('slice with a step')
        elif isinstance(n, ast.Compare):
            for o in n.ops: f.add('compare ' + type(o).__name__)
            if len(n.ops) > 1: f.add('two compares in one')
            if isinstance(n.left, ast.Tuple): f.add('compare tuples')
        elif isinstance(n, ast.BinOp): f.add('op ' + type(n.op).__name__)
        elif isinstance(n, ast.AugAssign): f.add('op= ' + type(n.op).__name__)
        elif isinstance(n, ast.UnaryOp): f.add('not' if isinstance(n.op, ast.Not) else 'minus sign')
        elif isinstance(n, ast.BoolOp): f.add(type(n.op).__name__.lower())
        elif isinstance(n, ast.Assign):
            if len(n.targets) > 1: f.add('a = b = c')
            for g in n.targets:
                if isinstance(g, ast.Tuple): f.add('two names at once')
                if isinstance(g, ast.Subscript): f.add('put into a place [ ] =')
                if isinstance(g, ast.Attribute): f.add('put into a field .x =')
                if isinstance(g, ast.Tuple) and any(isinstance(e, ast.Attribute) for e in g.elts): f.add('fields at once')
        elif isinstance(n, ast.For):
            if isinstance(n.target, ast.Tuple): f.add('for with two names')
            if n.orelse: f.add('for else')
        elif isinstance(n, ast.FunctionDef):
            if n.name.startswith('__'): f.add('def ' + n.name)
            if n.args.vararg: f.add('def with *')
            if n.args.defaults: f.add('usual value')
            if any(isinstance(b, ast.FunctionDef) for b in ast.walk(n) if b is not n): f.add('def inside def')
            if any(isinstance(c, ast.Call) and isinstance(c.func, ast.Name) and c.func.id == n.name for c in ast.walk(n)): f.add('calls itself')
        elif isinstance(n, ast.ClassDef):
            f.add('class' + (' from another' if n.bases else ''))
        elif isinstance(n, (ast.If, ast.While)):
            test = n.test
            if isinstance(test, (ast.Name, ast.Attribute)): f.add(('while' if isinstance(n, ast.While) else 'if') + ' name (counts as yes)')
            if isinstance(test, ast.UnaryOp) and isinstance(test.op, ast.Not) and isinstance(test.operand, (ast.Name, ast.Attribute)): f.add('if not name (empty counts as no)')
        elif isinstance(n, ast.Return):
            if n.value is None: f.add('return alone')
            if isinstance(n.value, ast.Tuple): f.add('return two')
        elif k in ('Lambda','IfExp','JoinedStr','Try','With','Raise','Assert','Global','Nonlocal','Yield','Break','Continue','Set','Dict','Tuple','List','Import','ImportFrom','Starred','While','Pass','Delete','NamedExpr'): f.add(k)
        elif isinstance(n, ast.Constant) and n.value is None: f.add('None')
        elif isinstance(n, ast.Subscript) and isinstance(n.value, ast.Subscript): f.add('two brackets [ ][ ]')
    return f
seen = {}
for s in road:
    here = set()
    for c in s['shown']:
        g = feats(c)
        if g: here |= g
    for g in here: seen.setdefault(g, s['id'] + '/' + s['step'])
    if (not only or s['id'] in only) and s['id'].startswith('66'):
        for i, a in enumerate(s['answers']):
            g = feats(a)
            if g is None: print(s['id'], s['step'], 'answer', i + 1, 'cannot be read'); continue
            new = sorted(x for x in g if x not in seen and x != 'comprehension')
            if new: print(f"{s['id']}/{s['step']} answer {i+1}: {', '.join(new)}")
if '--where' in sys.argv:
    for k, v in sorted(seen.items(), key=lambda x: x[1]): print(v, k)
