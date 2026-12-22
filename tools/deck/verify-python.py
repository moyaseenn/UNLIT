"""Runs every Python program in the lesson deck and says whether the deck is right about it.

    python3 tools/deck/verify-python.py [ids or beginnings of ids ...]

Six promises are tested:
  - the model answer of every step passes all of its checks,
  - the starter of every step does not, so there is something left to do,
  - both answers of every practice problem pass, and every planted wrong
    answer fails at least one check,
  - every worked example prints the result printed beside it,
  - every prediction's right option is what the code really shows,
  - every planted fault in a many-file program first shows where `watch` says.

This is a plain checker for people who edit the deck. The game has its own
engine with the same rules; two independent readings of the rules are what
makes a mistake in either one visible.
"""
import ast
import collections
import concurrent.futures
import contextlib
import heapq
import io
import json
import pathlib
import re
import signal
import sys
import time
import types

DECK = pathlib.Path(__file__).resolve().parents[2] / 'src/content/deck'
TRACKS = ['py1', 'py2', 'ai', 'math', 'ml']
SECONDS = 4          # for one program over all of its checks
DEPTH = 490          # calls inside calls, close to what the game allows


class Refused(Exception):
    """The program ran, but it broke a rule the task states."""


class TimeUp(BaseException):
    """The program never came back."""


# --- comparing ---------------------------------------------------------------

NUMBER = re.compile(r'\d+(?:\.\d+)?(?:[eE][-+]?\d+)?')


def same_number(got, want):
    """Whole numbers match exactly. Decimals may carry float noise."""
    if got == want:
        return True
    if float(got).is_integer() and float(want).is_integer():
        return False
    return abs(got - want) <= max(1, abs(want)) * 1e-6


def same_value(got, want):
    if isinstance(got, bool) or isinstance(want, bool):
        return got is want
    if isinstance(got, (int, float)) and isinstance(want, (int, float)):
        return same_number(got, want)
    if isinstance(got, list) and isinstance(want, list):
        return len(got) == len(want) and all(map(same_value, got, want))
    if isinstance(got, dict) and isinstance(want, dict):
        return got.keys() == want.keys() and all(same_value(got[k], want[k]) for k in want)
    return type(got) is type(want) and got == want


def rows_of(text):
    """The lines a person can see: no spaces at the ends, no blank lines at the bottom."""
    rows = [row.rstrip(' \t') for row in text.replace('\r\n', '\n').split('\n')]
    while rows and not rows[-1]:
        rows.pop()
    return rows


def noisy(text):
    digits = re.sub(r'[eE].*', '', text).replace('.', '').lstrip('0')
    return bool(re.search(r'[.eE]', text)) and len(digits) >= 12


def same_row(got, want):
    """Exact, except that 0.30000000000000004 is as good as 0.3."""
    if got == want:
        return True
    if NUMBER.split(got) != NUMBER.split(want):
        return False
    pairs = zip(NUMBER.findall(got), NUMBER.findall(want))
    return all(g == w or noisy(g) and re.search(r'[.eE]', w) and same_number(float(g), float(w)) for g, w in pairs)


def same_screen(got, want):
    got, want = rows_of(got), rows_of(want)
    return len(got) == len(want) and all(map(same_row, got, want))


# --- replies and files -------------------------------------------------------

def scripted_replies(rows, screen):
    """An input() that answers from the setup, and minds the prompts it names."""
    replies, prompts, shown = [], {}, ''
    for row in rows:
        if row.startswith('# Prompt '):
            shown += json.loads(row[len('# Prompt '):])
            prompts[len(replies)] = shown
        else:
            replies.append(json.loads(row))
    waiting = collections.deque(enumerate(replies))

    def ask(prompt='', /):
        print(prompt, end='')
        if not waiting:
            raise EOFError('no reply left')
        at, reply = waiting.popleft()
        if at in prompts and screen.getvalue() != prompts.pop(at):
            raise Refused('a prompt is missing or different')
        return reply

    def finish():
        if prompts:
            raise Refused('a prompt was never shown')

    return ask, finish


class Page(io.StringIO):
    """One open file of a Shelf."""

    def __init__(self, shelf, name, mode, newline):
        self.shelf, self.name, self.writes = shelf, name, mode[0] != 'r'
        super().__init__('' if mode[0] == 'w' else shelf.files.get(name, ''), newline=newline)
        if mode[0] == 'a':
            self.seek(0, 2)

    def close(self):
        if self.writes and not self.closed:
            self.shelf.files[self.name] = self.getvalue()
            self.shelf.read_back = False
        super().close()

    def _taken(self, text):
        if self.name == self.shelf.source:
            self.shelf.read_source = True
        elif self.tell() == len(self.getvalue()):
            self.shelf.read_back = True
        return text

    def read(self, size=-1):
        return self._taken(super().read(size))

    def readline(self, size=-1):
        return self._taken(super().readline(size))


class Shelf:
    """The one file a task gives and the one it may save, both in memory."""

    def __init__(self, rows):
        self.exact = None
        if rows[-1].startswith(('# Shown exactly ', '# Saved exactly ')):
            self.exact = (rows[-1][:7], json.loads(rows[-1][len('# Shown exactly '):]))
            rows = rows[:-1]
        self.source = rows[0].removeprefix('# Memory file ')
        self.target = rows[2].removeprefix('# Save ') if len(rows) > 2 else None
        self.files = {self.source: json.loads(rows[1])}
        self.read_source = self.read_back = False

    def open(self, name, mode='r', *, encoding=None, newline=None):
        if mode not in ('r', 'rt', 'w', 'wt', 'a', 'at'):
            raise ValueError('read with r, write with w, add with a')
        if mode[0] != 'r' and name != self.target:
            raise PermissionError(f'{name} is read only')
        if mode[0] == 'r' and name not in self.files:
            raise FileNotFoundError(name)
        return Page(self, name, mode, newline)

    def finish(self, screen):
        kept = lambda text: [row for row in text.rstrip(' \t\n').split('\n')]
        if self.exact and self.exact[0] == '# Shown' and kept(screen) != kept(self.exact[1]):
            raise Refused('spaces at the ends of lines differ')
        if not self.target:
            return
        if not (self.read_source and self.read_back and self.target in self.files):
            raise Refused('the new file has to be written, closed, opened again and read')
        saved = self.files[self.target].replace('\r\n', '\n')
        if screen.replace('\r\n', '\n') not in (saved, saved + '\n'):
            raise Refused('the screen differs from the saved file')
        if self.exact:
            want = self.exact[1]
            if saved != want and not (want and not want.endswith('\n') and saved == want + '\n'):
                raise Refused('the saved file differs')


# --- techniques --------------------------------------------------------------

class Nesting:
    """Notices one of the program's functions being called while it is still running."""

    def __init__(self):
        self.running, self.found = collections.Counter(), False

    def __call__(self, frame, event, _=None):
        if frame.f_code.co_filename != 'flight.py':
            return
        if event == 'call':
            self.running[frame.f_code] += 1
            self.found = self.found or self.running[frame.f_code] > 1
        elif event == 'return':
            self.running[frame.f_code] -= 1


class CountedList(list):
    """Counts how many items a search looks at."""
    reads = 0

    def __getitem__(self, key):
        found = super().__getitem__(key)
        self.reads += len(found) if isinstance(key, slice) else 1
        return found

    def __iter__(self):
        for item in super().__iter__():
            self.reads += 1
            yield item

    def __contains__(self, key):
        return any(item == key for item in self)


def halves(items):
    """Every piece a merge sort is called with."""
    yield items
    if len(items) > 1:
        middle = len(items) // 2
        yield from halves(items[:middle])
        yield from halves(items[middle:])


def call_with_method(method, call, env, nesting):
    """Runs the call of a structure task and says whether its technique was used."""
    node = ast.parse(call, mode='eval').body
    function = eval(compile(ast.Expression(node.func), 'check', 'eval'), env)
    args = [ast.literal_eval(arg) for arg in node.args]
    if method == 'integer':
        value = function(*args)
        return value, type(value) is int
    if method == 'unchanged':
        before = list(args[0])
        value = function(*args)
        return value, args[0] == before
    if method in ('lower', 'bounds', 'departure'):
        items = args[0] = CountedList(args[0])
        value = function(*args)
        budget = (3 * len(items).bit_length() + 1) * (2 if method == 'bounds' else 1)
        return value, items.reads <= budget

    seen = collections.Counter()
    pieces = []
    wanted = list(halves(list(args[0]))) if method == 'halves' else []

    def in_program(frame):
        while frame is not None:
            if frame.f_code.co_filename == 'flight.py':
                return True
            frame = frame.f_back
        return False

    def watch(frame, event, what):
        nesting(frame, event)
        name = frame.f_globals.get('__name__')
        if event == 'call':
            if name == 'heapq':
                seen['heapq'] += 1
                seen['nsmallest'] += frame.f_code is heapq.nsmallest.__code__
            if method == 'halves' and frame.f_code is function.__code__:
                pieces.append(list(frame.f_locals[function.__code__.co_varnames[0]]))
        elif event == 'c_call':
            owner = getattr(what, '__self__', None)
            seen['heapq'] += what.__module__ in ('heapq', '_heapq')
            seen['heappop'] += what is heapq.heappop
            seen['popleft'] += what.__name__ == 'popleft' and isinstance(owner, collections.deque)
            if (what is sorted or what.__name__ == 'sort' and isinstance(owner, list)) and in_program(frame):
                seen['sort'] += not (method == 'heap' and name == 'heapq')

    sys.setprofile(watch)
    try:
        value = function(*args)
    finally:
        sys.setprofile(None)
    if method == 'turns':
        return value, seen['popleft'] == sum(args[0])
    if method == 'sift':
        return value, not seen['sort'] and not seen['heapq']
    if method == 'settle':
        return value, seen['heappop'] >= len(value[1]) - 1
    if method == 'heap':
        enough = not args[0] or args[1] <= 0 or seen['nsmallest'] or seen['heappop'] >= min(len(args[0]), args[1])
        return value, not seen['sort'] and bool(enough)
    if method == 'halves':
        return value, not seen['sort'] and sorted(pieces) == sorted(wanted)
    return value, not seen['sort']    # insert, merge, pivot


# --- running -----------------------------------------------------------------

def scope_with(files):
    """A fresh set of names for one check, able to import the project's files."""
    scope = dict(vars(__import__('builtins')))
    loaded = {}

    def bring(name, *rest):
        if name + '.py' not in files:
            return __import__(name, *rest)
        if name not in loaded:
            loaded[name] = types.ModuleType(name)
            loaded[name].__dict__['__builtins__'] = scope
            exec(compile(files[name + '.py'], name + '.py', 'exec'), loaded[name].__dict__)
        return loaded[name]

    if files:
        scope['__import__'] = bring
    return {'__builtins__': scope, '__name__': '__main__'}


def has_tuple(value):
    if isinstance(value, dict):
        value = list(value.values())
    return isinstance(value, tuple) or isinstance(value, list) and any(map(has_tuple, value))


def run_check(task, code, files, check):
    """Runs one check and raises when it does not pass. Returns whether a function called itself."""
    env = scope_with(files)
    screen = io.StringIO()
    setup = check.get('setup', '')
    finish = None
    if setup.startswith('# Scripted input\n'):
        env['__builtins__']['input'], done = scripted_replies(setup.split('\n')[1:], screen)
        finish = lambda _: done()
    elif setup.startswith('# Memory file '):
        shelf = Shelf(setup.split('\n'))
        env['__builtins__']['open'], finish = shelf.open, shelf.finish
    nesting = Nesting()
    with contextlib.redirect_stdout(screen):
        if not finish:
            exec(compile(setup, 'setup', 'exec'), env)
        exec(compile(code, 'flight.py', 'exec'), env)
        if task['mode'] == 'stdout':
            if finish:
                finish(screen.getvalue())
            if not same_screen(screen.getvalue(), check['want']):
                raise Refused(f"printed {screen.getvalue()!r}, wanted {check['want']!r}")
            return False
        if task.get('method'):
            value, used = call_with_method(task['method'], check['call'], env, nesting)
            if not used:
                raise Refused(f"the technique '{task['method']}' was not used")
        else:
            sys.setprofile(nesting if task.get('recursive') else None)
            try:
                value = eval(compile(check['call'], 'check', 'eval'), env)
            finally:
                sys.setprofile(None)
    if task.get('list') and isinstance(check['want'], list) and has_tuple(value):
        raise Refused('gave a tuple where a list is asked for')
    if not same_value(json.loads(json.dumps(value, allow_nan=False)), check['want']):
        raise Refused(f"gave {value!r}, wanted {check['want']!r}")
    return nesting.found


def limited(work):
    """Runs work() with a time limit and says what went wrong, or None."""
    def ring(*_):
        raise TimeUp

    signal.signal(signal.SIGALRM, ring)
    signal.setitimer(signal.ITIMER_REAL, SECONDS)
    depth, frame = 0, sys._getframe()
    while frame:
        depth, frame = depth + 1, frame.f_back
    sys.setrecursionlimit(DEPTH + depth)
    try:
        work()
    except TimeUp:
        return 'never finished'
    except Exception as error:
        return f'{type(error).__name__}: {error}'[:300]
    except SystemExit:
        return 'left the program early'
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        sys.setprofile(None)
        sys.setrecursionlimit(1000)
    return None


def judge(task, code, changed):
    """What is wrong with a program for this task, or None when every check passes."""
    files = {**task.get('files', {}), **changed}

    def work():
        called_itself = [run_check(task, code, files, check) for check in task['checks']]
        if task.get('recursive') and not any(called_itself):
            raise Refused('no function called itself')

    return limited(work)


def shown(code, setup='', call=''):
    """What a worked example or a prediction prints, or the name of its error."""
    screen = io.StringIO()
    raised = []

    def work():
        env = scope_with({})
        finish = None
        if setup.startswith('# Scripted input\n'):
            env['__builtins__']['input'], finish = scripted_replies(setup.split('\n')[1:], screen)
        elif setup.startswith('# Memory file '):
            env['__builtins__']['open'] = Shelf(setup.split('\n')).open
        with contextlib.redirect_stdout(screen):
            if not setup.startswith(('# Scripted input\n', '# Memory file ')):
                exec(compile(setup, 'setup', 'exec'), env)
            try:
                exec(compile(code, 'flight.py', 'exec'), env)
                if call:
                    value = eval(compile(call, 'check', 'eval'), env)
                    if value is not None or not screen.getvalue():
                        print(repr(value))
            except Exception as error:
                raised.append(type(error).__name__)

    trouble = limited(work)
    return screen.getvalue(), trouble or (raised[0] if raised else None)


def fault_shows(step):
    """Whether the starter, on its first check, reaches the wrong value that `watch` names."""
    watch = step['watch']
    wanted = {**watch['when'], watch['name']: watch['value']}
    met = []

    def trace(frame, event, _):
        if frame.f_code.co_filename == watch['file'] and event == 'line' and frame.f_lineno == watch['line']:
            met.append(all(repr(frame.f_locals.get(name)) == value for name, value in wanted.items()))
        return trace

    def work():
        sys.settrace(trace)
        try:
            run_check(step, step['starter'], step['files'], step['checks'][0])
        except Exception:
            pass    # the starter is broken on purpose
        finally:
            sys.settrace(None)

    limited(work)
    return any(met)


# --- the deck ----------------------------------------------------------------

def test_step(step):
    """Everything this step promises: a list of (kind, ok, words)."""
    found = []
    changed = step.get('answerFiles', [{}] * len(step['answers']))
    for n, code in enumerate(step['answers']):
        trouble = judge(step, code, changed[n])
        found.append(('answer', trouble is None, f'answer {n + 1}: {trouble}'))
    found.append(('starter', judge(step, step['starter'], {}) is not None, 'starter passes before anything is typed'))
    for n, wrong in enumerate(step.get('wrong', [])):
        trouble = judge(step, wrong['code'], wrong.get('files', {}))
        found.append(('wrong', trouble is not None, f"wrong {n + 1} passes: {wrong['slip']}"))
    if 'example' in step:
        text, error = shown(step['example'], step.get('exampleSetup', ''), step.get('exampleCall', ''))
        ok = same_screen(text, step['result']) and error == step.get('raises')
        found.append(('example', ok, f"example shows {text!r} {error or ''}, not {step['result']!r}"))
    if 'predict' in step:
        quiz = step['predict']
        text, error = shown(quiz['code'], quiz.get('setup', ''), quiz.get('call', ''))
        right = quiz['options'][quiz['right']]
        ok = same_screen(text, right) or bool(error) and error in right
        found.append(('prediction', ok, f"prediction shows {text!r} {error or ''}, not {right!r}"))
    if 'watch' in step:
        found.append(('fault', fault_shows(step), f"watch is never met: {step['watch']}"))
    return step['id'], found


def main():
    asked = tuple(sys.argv[1:])
    began = time.time()
    steps = []
    for track in TRACKS:
        for skill in json.loads((DECK / f'{track}.json').read_text()):
            steps += [step for step in skill['steps'] + skill['practice'] if step['id'].startswith(asked or '')]
    tally = collections.Counter()
    failures = []
    with concurrent.futures.ProcessPoolExecutor() as pool:
        for at, found in pool.map(test_step, steps, chunksize=8):
            for kind, ok, words in found:
                tally[kind, ok] += 1
                if not ok:
                    failures.append(f'{at} {words}')
    for words in failures:
        print('FAIL', words)
    print(f'{len(steps)} steps and problems in {time.time() - began:.1f} s')
    for kind, meaning in [('answer', 'answers pass'), ('starter', 'starters fail'), ('wrong', 'planted wrong answers fail'),
                          ('example', 'worked examples print their result'), ('prediction', 'predictions are right'),
                          ('fault', 'planted faults show where they are said to')]:
        good, bad = tally[kind, True], tally[kind, False]
        print(f'  {good} of {good + bad} {meaning}')
    sys.exit(bool(failures))


if __name__ == '__main__':
    main()
