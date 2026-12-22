"""Runs beginner programs through the real Python and writes RunReports.

Reads a JSON list of {task, code, files?} on stdin and writes a JSON list of
reports in the shape of src/engine/types.ts. It stands in for the game's own
engine in these tests, so what the explainer reads is what Python really said.
"""
import builtins
import collections
import io
import json
import signal
import sys
import traceback
import types

sys.setrecursionlimit(400)
MAIN = 'flight.py'
SECONDS = 1.0
MOST_TEXT = 20000


class TimeLimit(BaseException):
    pass


class OutputLimit(BaseException):
    pass


def alarm(*_):
    raise TimeLimit()


signal.signal(signal.SIGALRM, alarm)


class Screen(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > MOST_TEXT:
            raise OutputLimit()
        return super().write(text)


def streams(setup, scope):
    """The supplied replies and files some tasks run with. True when setup was one."""
    rows = setup.split('\n')
    if rows[0] == '# Scripted input':
        replies = collections.deque(json.loads(r) for r in rows[1:] if r and not r.startswith('#'))

        def ask(prompt=''):
            print(prompt, end='')
            if not replies:
                raise EOFError('EOF when reading a line')
            return replies.popleft()
        scope['input'] = ask
        return True
    if rows[0].startswith('# Memory file '):
        store = {rows[0][len('# Memory file '):]: json.loads(rows[1])}

        class Saved(io.StringIO):
            def __init__(self, name):
                super().__init__()
                self.name = name

            def close(self):
                if not self.closed:
                    store[self.name] = self.getvalue()
                super().close()

        def open_file(name, mode='r', **_):
            if 'w' in mode:
                return Saved(name)
            if name not in store:
                raise FileNotFoundError(2, 'No such file or directory', name)
            return io.StringIO(store[name])
        scope['open'] = open_file
        return True
    return False


def plain(value):
    """A returned value as JSON, or None when it has none."""
    if value is None or isinstance(value, (bool, int, str)):
        return True
    if isinstance(value, float):
        return value == value and abs(value) != float('inf')
    if isinstance(value, (list, tuple)):
        return all(plain(v) for v in value)
    if isinstance(value, dict):
        return all(isinstance(k, (str, int, float, bool)) for k in value) and all(plain(v) for v in value.values())
    return False


def same(got, want):
    if isinstance(got, bool) or isinstance(want, bool) or got is None or want is None:
        return type(got) is type(want) and got == want
    if isinstance(got, (int, float)) and isinstance(want, (int, float)):
        if isinstance(got, int) and isinstance(want, int):
            return got == want
        return got == want or abs(got - want) <= max(1, abs(want)) * 1e-6
    if isinstance(got, (list, tuple)) and isinstance(want, list):
        return len(got) == len(want) and all(same(g, w) for g, w in zip(got, want))
    if isinstance(got, dict) and isinstance(want, dict):
        return {str(k) for k in got} == set(want) and all(same(v, want[str(k)]) for k, v in got.items())
    return type(got) is type(want) and got == want


def seen(text):
    rows = [r.rstrip(' \t') for r in text.replace('\r\n', '\n').split('\n')]
    while rows and rows[-1] == '':
        rows.pop()
    return rows


def as_error(e, files):
    kind = type(e).__name__
    if isinstance(e, TimeLimit):
        out = {'kind': 'TimeLimit', 'message': 'The program ran too long.'}
    elif isinstance(e, OutputLimit):
        out = {'kind': 'OutputLimit', 'message': 'The program printed too much.'}
    elif isinstance(e, SyntaxError):
        out = {'kind': kind, 'message': e.msg, 'line': e.lineno}
        if e.offset:
            out['col'] = e.offset
        if e.end_offset and e.end_lineno == e.lineno and e.end_offset > (e.offset or 0):
            out['endCol'] = e.end_offset
        if e.filename and e.filename != MAIN:
            out['file'] = e.filename
        return out
    else:
        text = str(e).split('\n')[0]
        out = {'kind': kind, 'message': text}
    frames = [f for f in traceback.walk_tb(e.__traceback__) if f[0].f_code.co_filename in files]
    if frames:
        frame, line = frames[-1]
        out['line'] = line
        tb = e.__traceback__
        last = None
        while tb:
            if tb.tb_frame is frame:
                last = tb
            tb = tb.tb_next
        spots = list(last.tb_frame.f_code.co_positions())
        row, end_row, col, end = spots[last.tb_lasti // 2]
        if row == line and col is not None and end_row == row:
            out['col'], out['endCol'] = col + 1, end + 1
        if frame.f_code.co_filename != MAIN:
            out['file'] = frame.f_code.co_filename
    if isinstance(e, NameError):
        name = getattr(e, 'name', None)
        if name:
            near = traceback.TracebackException.from_exception(e)
            said = ''.join(near.format_exception_only()).strip().split("Did you mean: '")
            out['detail'] = {'name': name, **({'near': said[1].split("'")[0]} if len(said) > 1 else {})}
    return out


def run(job):
    task, code = job['task'], job['code']
    files = {**task.get('files', {}), **job.get('files', {})}
    report = {'ok': False, 'checks': [], 'trace': [], 'traceIndex': 0, 'work': 0, 'ms': 0}
    try:
        program = compile(code, MAIN, 'exec', dont_inherit=True)
        parts = {name: compile(text, name, 'exec', dont_inherit=True) for name, text in files.items()}
    except (SyntaxError, ValueError) as e:
        report['error'] = as_error(e, [MAIN, *files])
        return report
    for index, check in enumerate(task['checks']):
        scope = {**vars(builtins)}
        env = {'__builtins__': scope, '__name__': '__main__'}
        cache = {}

        def bring(name, *rest):
            file = name + '.py'
            if file not in parts:
                return builtins.__import__(name, *rest)
            if name not in cache:
                unit = cache[name] = types.ModuleType(name)
                unit.__dict__['__builtins__'] = scope
                exec(parts[file], unit.__dict__)
            return cache[name]
        scope['__import__'] = bring
        screen, real = Screen(), sys.stdout
        result = {'index': index, 'ok': False, 'gotText': '', 'wantText': ''}
        want = check.get('want')
        sys.stdout = screen
        signal.setitimer(signal.ITIMER_REAL, SECONDS)
        try:
            if not streams(check.get('setup', ''), scope):
                exec(compile(check.get('setup', ''), 'supply', 'exec'), env)
            exec(program, env)
            if task['mode'] == 'function':
                value = eval(compile(check['call'], 'check', 'eval'), env)
                signal.setitimer(signal.ITIMER_REAL, 0)
                result['ok'] = same(value, want) and not (task.get('list') and isinstance(value, tuple))
                result['gotText'], result['wantText'] = repr(value)[:400], repr(want)[:400]
                if plain(value):
                    result['got'] = value
                if screen.getvalue():
                    result['printed'] = screen.getvalue()[:400]
            else:
                text = screen.getvalue().replace('\r\n', '\n').removesuffix('\n')
                result['ok'] = seen(text) == seen(want)
                result['got'] = result['gotText'] = text
                result['wantText'] = want
        except BaseException as e:
            signal.setitimer(signal.ITIMER_REAL, 0)
            result['error'] = as_error(e, [MAIN, *files])
            result['wantText'] = want if isinstance(want, str) and task['mode'] == 'stdout' else repr(want)
            text = screen.getvalue()[:400]
            if text and task['mode'] == 'function':
                result['printed'] = text
            elif task['mode'] == 'stdout':
                result['got'] = result['gotText'] = text
        finally:
            signal.setitimer(signal.ITIMER_REAL, 0)
            sys.stdout = real
        report['checks'].append(result)
    bad = next((c['index'] for c in report['checks'] if not c['ok']), None)
    report['ok'] = bad is None
    report['traceIndex'] = bad or 0
    return report


if __name__ == '__main__':
    jobs = json.load(sys.stdin)
    json.dump([run(job) for job in jobs], sys.stdout)
