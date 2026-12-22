"""Which small pieces of Python a program is made of. Reads {"shown": [code, ...], "needs": {name: code, ...}} and says, for every program in needs, which of its pieces none of the shown ones had."""
import ast, io, json, sys, tokenize

BLOCKS = (ast.If, ast.For, ast.While, ast.FunctionDef, ast.ClassDef, ast.Try, ast.With)


def pieces(code):
    """A set of plain names like 'if', 'for inside a def', 'len()', '.append()', 'a comma in print'. Half a program (a frame with gaps, one line of a scrap) gives what can be read of it."""
    out = set()
    try:
        tree = ast.parse(code)
    except SyntaxError:
        whole = set()
        for line in code.split('\n'):
            try: whole |= pieces(line.strip()) if line.strip() else set()
            except RecursionError: pass
        return whole
    def name(n): return type(n).__name__.lower().replace('functiondef', 'def').replace('classdef', 'class')
    def walk(n, inside, before=None):
        here = inside
        if isinstance(n, BLOCKS):
            chain = isinstance(n, ast.If) and before is not None
            out.add('elif' if chain else name(n))
            if inside and not chain: out.add(f'{name(n)} inside {inside}')
            here = name(n)
            if isinstance(n, (ast.If, ast.For, ast.While)) and n.orelse and not (isinstance(n, ast.If) and len(n.orelse) == 1 and isinstance(n.orelse[0], ast.If) and n.orelse[0].col_offset == n.col_offset): out.add('else' if isinstance(n, ast.If) else f'else after {here}')
        if isinstance(n, ast.If):
            walk(n.test, here)
            for c in n.body: walk(c, here)
            for c in n.orelse: walk(c, inside if isinstance(c, ast.If) and c.col_offset == n.col_offset else here, n if isinstance(c, ast.If) and c.col_offset == n.col_offset else None)
            return
        if isinstance(n, ast.Call):
            f = n.func
            what = f'{f.id}()' if isinstance(f, ast.Name) else f'.{f.attr}()' if isinstance(f, ast.Attribute) else 'a call of a call'
            if not (isinstance(f, ast.Name) and f.id not in dir(__builtins__) and f.id not in vars(__import__('builtins'))): out.add(what)
            if what == 'print()' and len(n.args) > 1: out.add('a comma in print')
            if what == 'print()' and not n.args: out.add('an empty print')
            for k in n.keywords: out.add(f'{k.arg}= in {what}')
        elif isinstance(n, ast.BinOp): out.add({'Add': '+', 'Sub': '-', 'Mult': '*', 'Div': '/', 'FloorDiv': '//', 'Mod': '%', 'Pow': '**'}.get(type(n.op).__name__, type(n.op).__name__))
        elif isinstance(n, ast.BoolOp): out.add(name(n.op))
        elif isinstance(n, ast.UnaryOp): out.add('not' if isinstance(n.op, ast.Not) else 'a minus in front')
        elif isinstance(n, ast.Compare):
            for o in n.ops: out.add({'Gt': '>', 'GtE': '>=', 'Lt': '<', 'LtE': '<=', 'Eq': '==', 'NotEq': '!=', 'In': 'in', 'NotIn': 'not in', 'Is': 'is', 'IsNot': 'is not'}[type(o).__name__])
            if len(n.ops) > 1: out.add('two questions in one, like 1 < x < 5')
        elif isinstance(n, ast.AugAssign): out.add({'Add': '+=', 'Sub': '-=', 'Mult': '*='}.get(type(n.op).__name__, 'another ?='))
        elif isinstance(n, ast.Assign):
            out.add('=')
            if len(n.targets) > 1: out.add('a = b = ...')
            for t in n.targets: out.add({'Tuple': 'two names left of =', 'Subscript': 'a place left of =', 'Attribute': 'self.x left of ='}.get(type(t).__name__, '='))
        elif isinstance(n, ast.For) and isinstance(n.target, ast.Tuple): out.add('for with two names')
        elif isinstance(n, (ast.List, ast.Dict, ast.Tuple, ast.Set)): out.add(f'a {name(n)}'); 
        elif isinstance(n, ast.Subscript): out.add('a slice [a:b]' if isinstance(n.slice, ast.Slice) else 'a place [i]')
        elif isinstance(n, ast.JoinedStr): out.add('an f-string')
        elif isinstance(n, ast.FormattedValue) and n.format_spec is not None: out.add('a format after : in an f-string')
        elif isinstance(n, (ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp)): out.add('a list made in one line')
        elif isinstance(n, ast.IfExp): out.add('if in the middle of a line')
        elif isinstance(n, ast.Import): out.update(f'import {a.name}' for a in n.names)
        elif isinstance(n, ast.ImportFrom): out.add(f'from {n.module} import')
        elif isinstance(n, (ast.Return, ast.Break, ast.Continue, ast.Pass, ast.Raise, ast.Global, ast.Lambda, ast.Yield, ast.Assert, ast.Starred, ast.Await)): out.add(name(n))
        elif isinstance(n, ast.Constant): out.add({bool: 'True and False', float: 'a number with a point', type(None): 'None'}.get(type(n.value), 'words' if isinstance(n.value, str) else 'numbers'))
        elif isinstance(n, ast.ExceptHandler): out.add('except')
        for c in ast.iter_child_nodes(n): walk(c, here)
    for n in tree.body: walk(n, '')
    try:
        for t in tokenize.generate_tokens(io.StringIO(code).readline):
            if t.type == tokenize.COMMENT: out.add('a # note')
            if t.type == tokenize.STRING:
                q = t.string.lstrip('rRbBuUfF')
                if q.startswith("'''") or q.startswith('"""'): out.add('words over several lines')
                elif q.startswith("'"): out.add("words in ' marks")
                if '\\' in t.string: out.add('a backslash in words')
    except (tokenize.TokenError, IndentationError): pass
    return out


job = json.load(sys.stdin)
shown = set()
for c in job['shown']: shown |= pieces(c)
print(json.dumps({'missing': {k: sorted(pieces(c) - shown) for k, c in job['needs'].items()}, 'shown': sorted(shown)}))
