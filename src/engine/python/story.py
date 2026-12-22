"""Writes down what a program does, one small event at a time (`TraceEvent` in types.ts).

The story runs a copy of the program that tells which line it comes to and what it
reads, works out and tests there (weave.py). Python itself reports the calls and
returns, and the rounds of a `for` (sys.monitoring). After each step the names in
view are compared with how they were last shown, and what changed is told as `set`,
whether it was assigned or changed in place.

What the stage can rely on:
  - top-level code has depth 0 and a function called from it depth 1. A call, its
    lines, its names and its `ret` share one depth. A function left by an error
    has no `ret`; the next event is simply less deep.
  - `line` comes once per statement, at its first line, however many lines it has;
    loops come back to their `for` or `while` line before every round. A `read` or
    `calc` further down in such a statement has a different `l`.
  - a list, dict, set or object changed in place is told for every name in view that holds
    it: those of the function that changed it, of its nearest callers and at depth 0.
  - a generator is a call each time it runs on and a `ret` each time it yields.
  - the screen is every `out.s` and `ask.s` put together, in order.
  - depth 0 holds the names of flight.py. A name at the top of another file is told
    on the level of the functions that use it, like a name of their own.
  - lambdas and comprehensions are part of the line they stand on.
  - in a long run `read` and `calc` stop first, long before the rest is cut short.
"""
import ast
import json
import sys
from itertools import islice
from types import BuiltinFunctionType, FunctionType, ModuleType

from .limits import Clock, Stop, events, every_code, listen, monitoring, TOOL
from .values import Painter, Snapshot, is_a, plain_name
from .weave import CALC, FUNCTION, LINE, READ, TESTED, Woven

MOST_EVENTS = 4000
MOST_DETAILS = 4000       # `read` and `calc`, on top of those
MOST_PAINTED = 100_000    # values in all pictures together, about 4 MB of JSON
MOST_CALLERS = 3          # whose names are looked at again when a list has changed in place
MOST_SECONDS = 1.5        # for a program that is slow without doing much that can be shown

INSIDE_LINES = events.JUMP | events.PY_START    # what a lambda or comprehension reports, only to keep an eye on the clock
LISTENED = INSIDE_LINES | events.PY_RESUME | events.PY_RETURN | events.PY_YIELD
UNSHOWN = FunctionType, BuiltinFunctionType, ModuleType, type
HARMLESS = set('''str repr len round int float bool abs min max sum sorted reversed list tuple type isinstance range
    enumerate zip map join format upper lower title capitalize strip ljust rjust center zfill items keys values get
    super __repr__ __str__'''.split())


def harmless(tree):
    """Can every __repr__ in this code be called just to look, without changing or printing anything?"""
    for method in ast.walk(tree):
        if not isinstance(method, FUNCTION) or method.name not in ('__repr__', '__str__', '__format__'):
            continue
        for node in ast.walk(method):
            if isinstance(node, (ast.While, ast.Global, ast.Nonlocal, ast.Yield, ast.YieldFrom)):
                return False
            if isinstance(node, (ast.Attribute, ast.Subscript)) and not isinstance(node.ctx, ast.Load):
                return False
            if isinstance(node, ast.Call):
                called = getattr(node.func, 'id', None) or getattr(node.func, 'attr', None)
                on_local = called == 'append' and isinstance(node.func, ast.Attribute) and isinstance(node.func.value, ast.Name)
                if called not in HARMLESS and not on_local:
                    return False
    return True


class Running:
    """One of the player's frames while it runs."""

    def __init__(self, frame, scope, depth):
        self.frame, self.scope, self.depth = frame, scope, depth
        self.shown = {}         # name -> Snapshot, as last told
        self.views = []         # what to compare after each step: (shown, depth, names, globals or None for locals)
        self.place = None
        self.fresh = set()      # names already told during the present statement
        self.yes = False        # the latest answer of this statement's test
        self.broken = False     # an error cut the present statement short
        self.told = False       # has its `call` been told?


def careful(step):
    """Runs a step of the storyteller. It is deaf meanwhile, because looking at values may call
    a __repr__, and a mistake of its own ends the story but never the player's program."""
    def safe(self, *facts):
        if self.deaf:
            return None
        if self.over:
            raise self.over
        self.deaf = True
        try:
            return step(self, sys._getframe(1), *facts)
        except (Stop, RecursionError):
            raise
        except Exception as error:
            self.trouble = f'{type(error).__name__}: {error} in {step.__name__}'
            self.halt(Stop('Full', self.trouble))
        finally:
            self.deaf = False
    return safe


class Story:
    def __init__(self, program, room, tell=None):
        self.program = program
        self.room = room                  # frames this run may use on top of what the plain run could
        self.live = tell                  # called with each event as JSON, for a run that may never come back
        self.events = []
        self.steps = self.details = 0     # how many of them are `read` or `calc`, and how many are not
        self.text = []                    # printed since the last event
        self.active = []                  # the player's running frames, outermost first
        self.frames = {}                  # frame -> Running, sleeping generators included
        self.main = None                  # the names at the top of flight.py
        self.shown = {}                   # and what was shown of them
        self.deaf = False
        self.in_place = False             # did the latest look find a list, dict, set or object changed in place?
        self.over = None                  # the Stop that ends the run, once there is one
        self.full = False                 # did the story end before the program did?
        self.trouble = None               # a mistake of the storyteller's own, for the tests to find
        self.painter = Painter(program.own, all(map(harmless, program.trees.values())))
        self.woven = Woven(program.files)
        self.codes = self.woven.codes
        self.rounds = {}                  # (id of a code object, where a jump lands) -> the place of the `for` there, if any

    # -- being told ---------------------------------------------------------

    def start(self, space):
        """Setup has run: show the names it made, then listen to the player's code."""
        mentioned = {name for code in self.codes.values() for part in every_code(code) for name in part.co_names}
        self.main = space
        self.most_frames = sys.getrecursionlimit() - self.room + 3    # three frames of this file are on top when it is used
        self.clock = Clock(MOST_SECONDS, 0.005)    # it looks after every small step
        for name, hook in (LINE, self.line), (READ, self.read), (CALC, self.calc), (TESTED, self.tested):
            setattr(space['__builtins__'], name, hook)
        for name, value in space.items():
            if not name.startswith('__'):
                self.shown[name] = Snapshot(value, self.program.own)
                if name in mentioned or not is_a(value, UNSHOWN):
                    self.tell({'k': 'set', 'n': name, 'v': self.painter.paint(value), 'd': 0})
        listen({'JUMP': self.jump, 'PY_START': self.enter, 'PY_RESUME': self.enter,
                'PY_RETURN': self.leave, 'PY_YIELD': self.pause, 'PY_THROW': self.wake, 'PY_UNWIND': self.unwind,
                'RAISE': self.stumble})
        for code in self.codes.values():
            for part in every_code(code):
                monitoring.set_local_events(TOOL, part, LISTENED if self.woven.scope(part) else INSIDE_LINES)

    def finish(self, error):
        """The last changes, then the error if there was one, even when the story was full long before."""
        if not self.over and self.main is not None:
            self.compare(self.shown, 0, list(self.main), self.main, set(), set())
        self.active.clear()
        while self.frames:
            self.frames.popitem()    # the innermost first, see let_go() in driver.py
        self.flush()
        if error:
            told = {'k': 'err', 'l': error.get('line'), 'kind': error['kind'], 'msg': error['message'], 'file': error.get('file')}
            self.add({key: value for key, value in told.items() if value is not None})

    @careful
    def enter(self, frame, code, offset):
        """A function starts, a generator runs on, or a file or class body begins."""
        scope = self.woven.scope(code)
        depth = self.active[-1].depth if self.active else 0
        if not scope:
            return self.tick()
        if scope.kind == 'def':
            if len(self.active) > 100:
                self.not_too_deep()
            if self.active:
                self.settle(self.active[-1], self.halfway(self.active[-1]))
            depth += 1
        elif scope.kind == 'module':
            depth = 0
        running = self.frames.get(frame)
        if not running:
            running = self.frames[frame] = Running(frame, scope, depth)
        running.depth = depth
        self.set_views(running)
        self.active.append(running)
        if scope.kind == 'def':
            self.announce(running)

    @careful
    def wake(self, frame, code, offset, error):
        """A sleeping generator is told to stop. Usually it just ends, so its `call` waits for a line to run."""
        running = self.frames.get(frame)
        if running:
            running.told = False
            running.depth = (self.active[-1].depth if self.active else 0) + 1
            self.set_views(running)
            self.active.append(running)

    @careful
    def arrive(self, frame, number):
        """The program comes to a statement, or to the `while` line for another round."""
        running = self.frames[frame.f_back]
        if running.scope.kind == 'def' and not running.told:
            self.announce(running)
        self.move(running, self.woven.places[number])

    @careful
    def jump(self, frame, code, start, end):
        """A jump back is the next round of a `for`, which no statement can tell of, or a loop inside one line."""
        if end > start:
            return monitoring.DISABLE
        spot = id(code), end
        if spot not in self.rounds:
            line, _, column, _ = next(islice(code.co_positions(), end // 2, None))
            self.rounds[spot] = self.woven.rounds.get((code.co_filename, line, column))
        if self.rounds[spot]:
            self.move(self.frames[frame], self.rounds[spot])
        else:
            self.tick()

    def move(self, running, place):
        self.settle(running, self.written(running, place))
        running.place = place
        running.fresh.clear()
        running.broken = False
        self.tell({'k': 'line', 'l': place.line, 'd': running.depth, **self.file(running.scope)})

    @careful
    def leave(self, frame, code, offset, value):
        running = self.active.pop()
        del self.frames[frame]
        self.settle(running, self.written(running))
        if running.scope.kind == 'def':
            self.tell_return(running, value)

    @careful
    def pause(self, frame, code, offset, value):
        running = self.active.pop()
        self.settle(running, set())
        self.tell_return(running, value)

    @careful
    def unwind(self, frame, code, offset, error):
        running = self.frames.pop(frame, None)
        if running:
            self.active.pop()
            self.settle(running, set())

    @careful
    def stumble(self, frame, code, offset, error):
        running = self.frames.get(frame)
        if running:
            running.broken = True

    @careful
    def look(self, frame, kind, value, spot):
        if self.details == MOST_DETAILS or self.painter.painted > MOST_PAINTED / 2:
            return
        if kind == 'read' and is_a(value, UNSHOWN):
            return
        running = self.frames[frame.f_back]
        self.settle(running, self.halfway(running))
        self.flush()
        self.details += 1
        line, start, end, *name = spot
        event = {'k': kind, 'l': line, 'c0': start, 'c1': end, 'v': self.painter.paint(value), 'd': running.depth}
        self.add(event | {'n': name[0]} if name else event)

    @careful
    def test(self, frame, yes, line):
        running = self.frames[frame.f_back]
        self.settle(running, self.halfway(running))
        running.yes = yes
        self.tell({'k': 'test', 'l': line, 'yes': yes, 'd': running.depth})

    # The woven program calls these four.
    def line(self, number):
        self.arrive(number)

    def read(self, value, spot):
        self.look('read', value, spot)
        return value

    def calc(self, value, spot):
        self.look('calc', value, spot)
        return value

    def tested(self, yes, line):
        self.test(yes, line)
        return yes

    @careful
    def printed(self, frame, text):
        if not self.text and self.active:
            self.settle(self.active[-1], self.halfway(self.active[-1]))
        self.text.append(text)

    @careful
    def asked(self, frame, prompt, reply):
        if self.active:
            self.settle(self.active[-1], self.halfway(self.active[-1]))
        self.tell({'k': 'ask', 's': prompt, 'reply': reply})

    # -- working out what changed -------------------------------------------

    def not_too_deep(self):
        """The plain run ends too deep a recursion at Python's own limit. This run needs room for
        the storyteller on top, so its limit is higher and the same error is raised here instead."""
        try:
            sys._getframe(self.most_frames)
        except ValueError:
            return
        raise RecursionError('maximum recursion depth exceeded')

    def set_views(self, running):
        code, frame = running.frame.f_code, running.frame
        at_home = frame.f_globals is self.main
        if running.scope.kind == 'module' and at_home:
            running.views = [(self.shown, 0, None, self.main)]
        if running.scope.kind != 'def':
            return
        mine, theirs = [*code.co_varnames, *code.co_cellvars], {}
        now = frame.f_locals
        for name in code.co_freevars:
            # A variable of an outer function is shown there while that function runs, and here once it has gone.
            owner = next((outer for outer in reversed(self.active) if name in outer.frame.f_code.co_cellvars
                          and name in now and outer.frame.f_locals.get(name) is now[name]), None)
            theirs.setdefault(owner, []).append(name) if owner else mine.append(name)
        used = [name for name in code.co_names if name not in mine and name not in code.co_freevars]
        running.views = [(running.shown, running.depth, mine, None),
                         *((owner.shown, owner.depth, names, None) for owner, names in theirs.items()),
                         (self.shown, 0, used, self.main) if at_home else (running.shown, running.depth, used, frame.f_globals)]

    def written(self, running, to=None):
        """The names a statement has just written to, now that the frame goes on to the place `to`."""
        place = running.place
        if not place or running.broken:
            return set()
        if not place.kind:
            return place.sets
        if place.body_col is not None:
            ran = running.yes if place.kind in ('if', 'while') else place.kind in ('with', 'try') or place is to
            return place.sets | place.body_sets if ran else set()
        return place.sets if to and place.line < to.line <= place.last else set()

    def halfway(self, running):
        """The same in the middle of a line; None when a look would show a comprehension's own variable."""
        place = running.place
        if not place or place.mixed:
            return None
        if place.kind == 'for' and place.body_col is not None:
            code, at = running.frame.f_code, running.frame.f_lasti // 2
            column = next(islice(code.co_positions(), at, None))[2]
            return place.sets if column is not None and column >= place.body_col else set()
        return set()

    def settle(self, running, written):
        """Tell what changed in this frame since the last look."""
        if written is None:
            return
        self.in_place = False
        now = None
        for shown, depth, names, space in running.views:
            if space is None:
                space = now = now or dict(running.frame.f_locals)
            if names is None:
                names = [*shown, *(name for name in space if name not in shown)]
            self.compare(shown, depth, names, space, written, running.fresh)
        if self.in_place:
            self.ripple(running)

    def ripple(self, running):
        """A list that a function changes may hang on names of its callers and of the main program too.
        In a deep recursion only the nearest callers show it at once, the others when it is their turn."""
        callers = [other for other in self.active[-MOST_CALLERS - 1:] if other is not running and other.scope.kind == 'def']
        views = [(other.shown, other.depth, other.frame.f_locals) for other in reversed(callers)]
        for shown, depth, space in (*views, (self.shown, 0, self.main)):
            for name, old in shown.items():
                if not old.still(old.value) and space.get(name) is old.value:
                    shown[name] = Snapshot(old.value, self.program.own)
                    self.tell({'k': 'set', 'n': name, 'v': self.painter.paint(old.value), 'd': depth})

    def compare(self, shown, depth, names, space, written, fresh):
        for name in names:
            if name.startswith('__'):
                continue
            if name not in space:
                if shown.pop(name, None):
                    self.tell({'k': 'del', 'n': name, 'd': depth})
                continue
            value, old = space[name], shown.get(name)
            again = name in written and (depth, name) not in fresh
            if old and old.still(value) and not again:
                continue
            self.in_place |= bool(old) and old.value is value and old.held is not None
            shown[name] = Snapshot(value, self.program.own)
            if old or again or not is_a(value, UNSHOWN):    # `from math import *` makes no noise
                fresh.add((depth, name))
                self.tell({'k': 'set', 'n': name, 'v': self.painter.paint(value), 'd': depth})

    # -- telling ------------------------------------------------------------

    def announce(self, running):
        """A call, with its arguments; then the names it already has, for a generator that runs
        on or an inner function that carries variables of an outer one."""
        code, scope, now = running.frame.f_code, running.scope, dict(running.frame.f_locals)
        count = code.co_argcount + code.co_kwonlyargcount + bool(code.co_flags & 4) + bool(code.co_flags & 8)
        given = [name for name in code.co_varnames[:count] if name in now]
        running.told = True
        running.shown.clear()
        running.shown |= {name: Snapshot(now[name], self.program.own) for name in given}
        self.tell({'k': 'call', 'fn': plain_name(code.co_qualname), 'l': scope.line, 'd': running.depth,
                   'args': [[name, self.painter.paint(now[name])] for name in given], **self.file(scope)})
        shown, depth, names, _ = running.views[0]
        self.compare(shown, depth, names, now, set(), set())

    def tell_return(self, running, value):
        if running.told:
            self.tell({'k': 'ret', 'fn': plain_name(running.frame.f_code.co_qualname), 'v': self.painter.paint(value), 'd': running.depth})

    def file(self, scope):
        return {} if scope.file == self.program.main else {'file': scope.file}

    def halt(self, stop):
        """End the run: now, and again at every later step, so a bare `except:` cannot carry on."""
        self.over = stop
        self.full |= stop.kind == 'Full'
        raise stop

    def tick(self):
        self.clock.look()
        if self.steps >= MOST_EVENTS or self.painter.painted > MOST_PAINTED or self.clock.up():
            self.halt(Stop('Full', 'the story is long enough'))

    def tell(self, event):
        self.flush()
        self.tick()
        self.steps += 1
        self.add(event)

    def flush(self):
        if self.text:
            text, self.text = ''.join(self.text), []
            self.steps += 1
            self.add({'k': 'out', 's': text})

    def add(self, event):
        self.events.append(event)
        if self.live:
            self.live(json.dumps(event))
