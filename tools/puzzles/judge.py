"""Runs puzzle programs for the puzzle factory, one JSON job per line on stdin.

This is the build-time stand-in for the game's Python engine: the same setup
conventions (scripted replies, files kept in memory) and the same way of
reading a screen or a returned value, but in one long-lived process so that
tens of thousands of variants can be run in seconds.
"""
import ast
import builtins
import csv  # noqa: F401, loaded here so that no program is timed for it
import io
import json
import random
import signal
import sys
import types

LIMIT_SECONDS = 0.7     # of work, so a busy machine does not end anything early
OUTPUT_LIMIT = 20000


class TooLong(BaseException):
    """Not an Exception, so a program's own `except Exception` cannot swallow it."""


def alarm(_signal, _frame):
    raise TooLong()


signal.signal(signal.SIGVTALRM, alarm)
sys.setrecursionlimit(600)


class Screen(io.StringIO):
    def write(self, text):
        if self.tell() > OUTPUT_LIMIT:
            raise TooLong()
        return super().write(text)


class MemoryFile(io.StringIO):
    """A text file that keeps what was written when it is closed."""

    def __init__(self, store, name, mode, newline):
        text = '' if mode == 'w' else store.get(name, '')
        # Like a real file: line ends are made plain on reading unless newline="" asks for them raw.
        super().__init__(text.replace('\r\n', '\n') if mode == 'r' and newline is None else text, newline='')
        self.store, self.name, self.mode = store, name, mode
        if mode == 'a':
            self.seek(0, 2)

    def write(self, text):
        if self.mode == 'r':
            raise io.UnsupportedOperation('not writable')
        return super().write(text)

    def close(self):
        if not self.closed and self.mode != 'r':
            self.store[self.name] = self.getvalue()
        super().close()


def world(setup):
    """The names a program starts with. Returns (names, plain setup code)."""
    names = {'__name__': '__main__'}
    rows = setup.split('\n')
    if rows[0] == '# Scripted input':
        replies = [json.loads(r) for r in rows[1:] if not r.startswith('# ')]

        def ask(prompt=''):
            print(prompt, end='')
            if not replies:
                raise EOFError('No input lines left')
            return replies.pop(0)
        names['input'] = ask
        return names, ''
    if rows[0].startswith('# Memory file '):
        store = {rows[0][len('# Memory file '):]: json.loads(rows[1])}

        def memory_open(name, mode='r', encoding=None, newline=None):
            if mode not in ('r', 'w', 'a'):
                raise ValueError('invalid mode: ' + repr(mode))
            if mode == 'r' and name not in store:
                raise FileNotFoundError(name)
            return MemoryFile(store, name, mode, newline)
        names['open'] = memory_open
        return names, ''
    return names, setup


def plain(value):
    """A returned value as JSON, the way the engine compares it."""
    if isinstance(value, (list, tuple)):
        return [plain(v) for v in value]
    if isinstance(value, dict):
        return {str(k): plain(v) for k, v in value.items()}
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    raise TypeError('cannot send a ' + type(value).__name__)


def line_of(error, name):
    if isinstance(error, SyntaxError):
        return error.lineno
    line, trace = None, error.__traceback__
    while trace:
        if trace.tb_frame.f_code.co_filename == name:
            line = trace.tb_lineno
        trace = trace.tb_next
    return line


compiled = {}


def compile_once(code):
    if code not in compiled:
        if len(compiled) > 5000:
            compiled.clear()
        compiled[code] = compile(code, 'player', 'exec')
    return compiled[code]


def run(code, setup='', call='', tracer=None):
    screen = Screen()
    keep = sys.stdout, random.getstate()
    out = {'out': '', 'err': None}
    signal.setitimer(signal.ITIMER_VIRTUAL, LIMIT_SECONDS, 0.2)
    try:
        sys.stdout = screen
        names, plain_setup = world(setup)
        exec(plain_setup, names)
        program = compile_once(code)
        if tracer:
            sys.settrace(tracer)
        exec(program, names)
        sys.settrace(None)
        if call:
            out['value'] = plain(eval(call, names))
    except TooLong:
        out['err'] = {'kind': 'TimeLimit', 'message': 'ran too long', 'line': None}
    except BaseException as error:
        out['err'] = {'kind': type(error).__name__, 'message': str(error), 'line': line_of(error, 'player')}
    finally:
        sys.settrace(None)
        signal.setitimer(signal.ITIMER_VIRTUAL, 0)
        sys.stdout = keep[0]
        random.setstate(keep[1])
    out['out'] = screen.getvalue()
    return out


def seen(text):
    rows = [r.rstrip(' \t') for r in text.split('\n')]
    while rows and rows[-1] == '':
        rows.pop()
    return rows


def same_value(a, b):
    if isinstance(a, bool) or isinstance(b, bool) or a is None or b is None:
        return a is b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        if float(a).is_integer() and float(b).is_integer():
            return a == b
        return abs(a - b) <= max(1, abs(b)) * 1e-6
    if type(a) is not type(b):
        return False
    if isinstance(a, list):
        return len(a) == len(b) and all(map(same_value, a, b))
    if isinstance(a, dict):
        return a.keys() == b.keys() and all(same_value(a[k], b[k]) for k in a)
    return a == b


def tries(code, mode, checks):
    """One check after the other: does it hold, and if not, is it because the program never ends?"""
    for c in checks:
        r = run(code, c.get('setup', ''), c.get('call', ''))
        if r['err']:
            yield False, r['err']['kind'] == 'TimeLimit'
        else:
            yield same_value(r['value'], c['want']) if mode == 'function' else seen(r['out']) == seen(c['want']), False


def orders(lines, mode, checks):
    """Every different arrangement of the lines that passes the checks.

    Lines keep their indentation, so most arrangements cannot be Python at all.
    Building them front to back and dropping a branch as soon as its
    indentation breaks leaves few enough to run each one.
    """
    n = len(lines)
    indent = [len(l) - len(l.lstrip()) for l in lines]
    opens = [l.rstrip().endswith(':') for l in lines]
    good, tried, done = [], 0, set()

    def grow(order, stack):
        nonlocal tried
        if len(order) == n:
            if opens[order[-1]]:
                return
            code = '\n'.join(lines[i] for i in order)
            if code in done:
                return
            done.add(code)
            tried += 1
            try:
                compile(code, 'player', 'exec')
            except SyntaxError:
                return
            if all(ok for ok, _ in tries(code, mode, checks)):
                good.append(order[:])
            return
        used = set()
        for i in range(n):
            if i in order or lines[i] in used:
                continue
            used.add(lines[i])
            if order and opens[order[-1]]:
                if indent[i] <= stack[-1]:
                    continue
                grow(order + [i], stack + [indent[i]])
            else:
                if indent[i] not in stack:
                    continue
                grow(order + [i], stack[:stack.index(indent[i]) + 1])
    grow([], [0])
    compiled.clear()
    return {'ways': len(good), 'tried': tried, 'good': good[:50]}


def moments(code, setup=''):
    """Every time a line of the main program finishes, and what each name holds then."""
    steps, last = [], [None]

    def note(frame):
        if last[0] is None:
            return
        names = {}
        for k, v in frame.f_locals.items():
            if k.startswith('_') or callable(v) or isinstance(v, types.ModuleType) or hasattr(v, 'read'):
                continue
            names[k] = repr(v)
        steps.append([last[0], names])

    def tracer(frame, event, _arg):
        if frame.f_code.co_filename != 'player':
            return None
        if frame.f_code.co_name != '<module>':
            return None
        if event == 'call':
            return tracer
        if event == 'line' and frame.f_lineno == last[0]:
            return tracer    # a comprehension goes round within its line, and the line still runs once
        if event in ('line', 'return'):
            note(frame)
            last[0] = frame.f_lineno if event == 'line' else None
        return tracer
    r = run(code, setup, '', tracer)
    return {'steps': steps[:400], 'err': r['err'], 'out': r['out']}


OPS = {ast.Add: '+', ast.Sub: '-', ast.Mult: '*', ast.Div: '/', ast.FloorDiv: '//', ast.Mod: '%', ast.Pow: '**',
       ast.BitOr: '|', ast.BitAnd: '&', ast.BitXor: '^', ast.MatMult: '@', ast.LShift: '<<', ast.RShift: '>>',
       ast.Eq: '==', ast.NotEq: '!=', ast.Lt: '<', ast.LtE: '<=', ast.Gt: '>', ast.GtE: '>=', ast.In: 'in',
       ast.NotIn: 'not in', ast.Is: 'is', ast.IsNot: 'is not', ast.And: 'and', ast.Or: 'or', ast.Not: 'not'}


def ideas(code):
    """The pieces of Python a program uses, so a puzzle can be kept to what has been taught."""
    tree = ast.parse(code)
    found, own = set(), set()
    for n in ast.walk(tree):
        if isinstance(n, (ast.FunctionDef, ast.ClassDef)):
            own.add(n.name)
    for n in ast.walk(tree):
        kind = type(n).__name__
        if kind in ('For', 'While', 'If', 'IfExp', 'FunctionDef', 'Return', 'Lambda', 'ListComp', 'SetComp', 'DictComp',
                    'GeneratorExp', 'Try', 'Raise', 'With', 'ClassDef', 'Break', 'Continue', 'Pass', 'Global', 'Nonlocal',
                    'Assert', 'Yield', 'YieldFrom', 'NamedExpr', 'Starred', 'Slice', 'JoinedStr', 'Dict', 'Set', 'List', 'Delete', 'Match'):
            found.add(kind)
        if isinstance(n, ast.Name) and n.id not in own and not hasattr(builtins, n.id):
            found.add('a name')
        if isinstance(n, ast.Tuple):
            found.add('Tuple' if isinstance(n.ctx, ast.Load) else 'Unpack')
        if isinstance(n, ast.AugAssign):
            found.add(OPS[type(n.op)] + '=')
        if isinstance(n, ast.BinOp):
            found.add(OPS[type(n.op)])
        if isinstance(n, ast.Compare):
            found.update(OPS[type(o)] for o in n.ops)
            if len(n.ops) > 1:
                found.add('chained compare')
        if isinstance(n, ast.BoolOp):
            found.add(OPS[type(n.op)])
        if isinstance(n, ast.UnaryOp) and isinstance(n.op, ast.Not):
            found.add('not')
        if isinstance(n, ast.Subscript) and not isinstance(n.slice, ast.Slice):
            found.add('index' if isinstance(n.ctx, ast.Load) else 'index set')
        if isinstance(n, ast.FormattedValue) and n.format_spec is not None:
            found.add('format spec')
        if isinstance(n, (ast.For, ast.While)) and n.orelse:
            found.add('loop else')
        if isinstance(n, ast.If) and n.orelse:
            found.add('elif' if len(n.orelse) == 1 and isinstance(n.orelse[0], ast.If) else 'else')
        if isinstance(n, ast.Import):
            found.update('import ' + a.name for a in n.names)
        if isinstance(n, ast.ImportFrom):
            found.add('import ' + (n.module or ''))
        if isinstance(n, ast.FunctionDef):
            if n.args.defaults:
                found.add('default')
            if n.args.vararg:
                found.add('*args')
            if n.decorator_list:
                found.update('@' + ast.unparse(d) for d in n.decorator_list)
            if n.name.startswith('__'):
                found.add(n.name)
        if isinstance(n, ast.Try):
            if n.orelse:
                found.add('try else')
            if n.finalbody:
                found.add('finally')
        if isinstance(n, ast.Call):
            if isinstance(n.func, ast.Name) and n.func.id not in own and hasattr(builtins, n.func.id):
                found.add(n.func.id + '()')
                if n.func.id == 'print' and len(n.args) > 1:
                    found.add('print several')
            if isinstance(n.func, ast.Attribute) and n.func.attr not in own:
                found.add('.' + n.func.attr + '()')
            # A keyword is an idea of its own on Python's functions; on the
            # program's own functions it is always the same one idea.
            for k in n.keywords:
                mine = isinstance(n.func, ast.Name) and not hasattr(builtins, n.func.id)
                found.add('keyword call' if mine else str(k.arg) + '=')
        if isinstance(n, ast.Constant):
            if isinstance(n.value, float):
                found.add('float')
            if isinstance(n.value, bool):
                found.add('True/False')
            if n.value is None:
                found.add('None')
            if isinstance(n.value, str) and '\n' in n.value:
                found.add('\\n')
        if isinstance(n, ast.ExceptHandler) and n.type is not None:
            found.add('except ' + ast.unparse(n.type))
    return sorted(found)


def handle(job):
    op = job['op']
    if op == 'run':
        return run(job['code'], job.get('setup', ''), job.get('call', ''))
    if op == 'passes':
        # The game runs every check, so one that never ends counts even after another has failed.
        done = list(tries(job['code'], job['mode'], job['checks']))
        caught = [i for i, (ok, _) in enumerate(done) if not ok]
        return {'ok': not caught, 'caught': caught, 'endless': any(endless for _, endless in done)}
    if op == 'orders':
        return orders(job['lines'], job['mode'], job['checks'])
    if op == 'moments':
        return moments(job['code'], job.get('setup', ''))
    if op == 'ideas':
        return {'ideas': ideas(job['code'])}
    raise ValueError(op)


for line in sys.stdin:
    job = json.loads(line)
    try:
        answer = handle(job)
    except BaseException as error:
        answer = {'fault': type(error).__name__ + ': ' + str(error)}
    print(json.dumps({'id': job['id'], **answer}, ensure_ascii=False), flush=True)
