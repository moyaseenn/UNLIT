"""Runs the player's Python. session.ts calls these three, with JSON in and out:

  load(job)          compile the player's files, or say why they do not compile
  check(n)           run one check from nothing and say what came back
  story(n, error)    run it again, slower, and write down every step

Both say `alive` twice a second for as long as the program can still be stopped from here.

An example or a prediction is a job with one check that wants nothing.

Results always come from the plain run. The story is only for looking at, so
nothing it does can turn a right answer into a wrong one.
"""
import ast
import contextvars
import gc
import json
import sys
import warnings

from .errors import describe, syntax
from .limits import MOST_LINES, MOST_SECONDS, Meter, depth, every_code, listen, loops_in
from .methods import watched
from .story import Story
from .values import Painter, fields, is_a
from .weave import UNHEARD
from .world import World

DEEPEST = 1000        # calls inside calls, Python's own limit
ROOM = 600            # and what the storyteller may need on top of that
MOST_TEXT = 4000      # characters of a value, written out for the player
MOST_VALUES = 100_000 # numbers and words in one answer; no task wants a fraction of it
BRIEF = 200_000, 0.5  # lines and seconds for a check that will most likely not end


class Program:
    """The player's files, compiled. flight.py is the one that runs; it can import the others."""

    main = 'flight.py'

    def __init__(self, files):
        self.files = files
        self.trees = {name: ast.parse(text, name) for name, text in files.items()}
        self.codes = {name: compile(tree, name, 'exec', dont_inherit=True) for name, tree in self.trees.items()}
        self.parts = [part for code in self.codes.values() for part in every_code(code)]
        self.loops = {name: loops_in(tree) for name, tree in self.trees.items()}
        self.own = {'__main__', *(name.removesuffix('.py') for name in files)}    # the modules whose classes are the player's

    def load_libraries(self, setups):
        """Import now what the program and its setups will import, so that no check pays for it. Gives the names."""
        names = set()
        for node in (node for tree in (*self.trees.values(), *map(ast.parse, setups)) for node in ast.walk(tree)):
            if isinstance(node, ast.Import):
                names |= {alias.name.partition('.')[0] for alias in node.names}
            elif isinstance(node, ast.ImportFrom) and node.module:
                names.add(node.module.partition('.')[0])
        names = {name for name in names if f'{name}.py' not in self.files} - {'this'}
        for name in names:
            try:
                __import__(name)
            except Exception:
                pass    # the program meets the same error itself, on the line that asks for it
        return names

    def line_of(self, name):
        """The line that defines a function, `total` or `Lamp.add`."""
        block, node = self.trees[self.main].body, None
        for part in name.split('.'):
            node = next((node for node in block if getattr(node, 'name', None) == part), None)
            if not node:
                return None
            block = node.body
        return node.lineno


class Job:
    """What was loaded last. There is one player at one keyboard, so one is enough."""

    program = libraries = checks = seed = method = list = recursive = show = None


writer = Painter({'__main__'}, True)    # for values shown as text, where the player's own __repr__ is what they expect


def tidy(text):
    """One kind of line break, and no half characters (a deleted emoji can leave one), which Python would refuse to read."""
    text = text.replace('\r\n', '\n').replace('\r', '\n')
    return text.encode('utf-16-le', 'surrogatepass').decode('utf-16-le', 'replace')


def load(text):
    job = json.loads(text)
    for name in ('checks', 'seed', 'method', 'list', 'recursive', 'show'):
        setattr(Job, name, job.get(name))
    files = {name: tidy(text) for name, text in job['files'].items()}
    try:
        with warnings.catch_warnings():
            # `x is 5` is only a warning, in a place no player looks. It is nearly always a mistake, so it counts as one.
            warnings.filterwarnings('error', message='"is', category=SyntaxWarning)
            Job.program = Program(files)
    except SyntaxError as error:
        name = error.filename if error.filename in files else Program.main
        found = syntax(error, files[name])
        return json.dumps({'error': found if name == Program.main else found | {'file': name}})
    Job.libraries = Job.program.load_libraries([check.get('setup') or '' for check in Job.checks])
    return json.dumps({'wants': [writer.write(check.get('want'), room=MOST_TEXT) for check in Job.checks]})


def play(world, check, room=0, begin=None, answer=None):
    """The setup, the program, then the check's call. Gives (what the call gave, the error that ended it)."""
    space, call = world.space, check.get('call')
    try:
        if world.script.ordinary:
            exec(compile(check.get('setup') or '', 'setup', 'exec', dont_inherit=True), space)
        sys.setrecursionlimit(depth() + DEEPEST + room)
        if begin:
            begin(space)
        exec(world.codes[Program.main], space)
        if not call:
            return None, None
        if answer:
            return answer(call, space), None
        return eval(compile(call, 'check', 'eval', dont_inherit=True), space), None
    except SystemExit as error:
        return None, error if call else None    # exit() is a normal end, unless the check still had a question
    except BaseException as error:
        return None, error
    finally:
        listen({})
        sys.setrecursionlimit(DEEPEST + ROOM)


def let_go(error, own):
    """Take apart what a program leaves behind. The frames of a thousand calls, or a long chain of objects,
    would otherwise be freed one inside the other, too deep for the browser's own stack."""
    things = [thing for thing in gc.get_objects() if type(thing).__module__ in own]
    for thing in things[::100]:    # breaking the chain here and there is enough, and far quicker
        for name in fields(thing):
            object.__delattr__(thing, name)
    entries, frames, seen = [], [], set()
    while error and id(error) not in seen:
        seen.add(id(error))
        entry = error.__traceback__
        while entry:
            entries.append(entry)
            row, frame = [], entry.tb_frame
            while frame and id(frame) not in seen:
                seen.add(id(frame))
                row.append(frame)
                frame = frame.f_back
            frames += reversed(row)
            entry = entry.tb_next
        after = error.__cause__ or error.__context__
        error.__traceback__ = error.__cause__ = error.__context__ = None
        error = after
    for place in range(len(entries)):    # an entry holds the one inside it, so the outermost goes first
        entries[place] = None
    while frames:                        # a frame holds the one around it, so the innermost goes first
        frames.pop()


def as_json(value, room=None):
    """The value as JSON can hold it. Raises for a set, an object, a generator, nan…"""
    room = room or [MOST_VALUES]
    room[0] -= 1
    if value is None or is_a(value, (bool, int, str)):
        return value
    if is_a(value, float) and value - value == 0:    # neither nan nor infinite
        return value
    if is_a(value, (list, tuple)) and room[0] > 0:
        return [as_json(item, room) for item in value]
    if is_a(value, dict) and room[0] > 0:
        found = {json.loads(json.dumps({key: 0})).popitem()[0]: as_json(item, room) for key, item in value.items()}
        if len(found) == len(value):    # 1 and '1' would become one key
            return found
    raise TypeError


def has_tuple(value):
    if is_a(value, (list, tuple)):
        return is_a(value, tuple) or any(map(has_tuple, value))
    return is_a(value, dict) and any(map(has_tuple, value.values()))


def in_kind(want, value):
    """The wanted value as the player would have written it: JSON has only text for keys, and no tuples."""
    if isinstance(want, list):
        near = list(value) if is_a(value, (list, tuple)) else []
        items = [in_kind(item, near[min(place, len(near) - 1)] if near else None) for place, item in enumerate(want)]
        return tuple(items) if is_a(value, tuple) and not Job.list else items
    if isinstance(want, dict) and is_a(value, dict) and value:
        near = next(iter(value.values()))
        numbers = all(type(key) is int for key in value)
        return {int(key) if numbers and key.lstrip('-').isdigit() else key: in_kind(item, near) for key, item in want.items()}
    return want


def show(value, world):
    """An example's call shows what it gives, as the Python prompt does. None is only worth a word when there is no other."""
    if value is not None or not world.screen.text():
        print(repr(value))


def check(number, brief, alive):
    program, given = Job.program, Job.checks[number]
    gc.collect()    # so that nothing left by the last check wakes up in this one
    meter = Meter(program.loops, *BRIEF if brief else (MOST_LINES, MOST_SECONDS), alive)
    result = {}

    def by_method(call, space):
        value, result['fits'] = watched(Job.method, call, space, program.files)
        return value

    with World(program.codes, Job.libraries, given.get('setup') or '', f'{Job.seed}:{number}', meter.halt) as world:
        meter.start(program.parts, Job.recursive)
        value, error = contextvars.copy_context().run(play, world, given, answer=by_method if Job.method else None)
        error = error or meter.stop    # which gets lost when it is raised in a __del__
        result |= {'work': meter.count(), 'recursive': meter.recursive}
        if error:
            result['error'] = describe(error, program, world.space)
        elif given.get('call'):
            if Job.show:
                show(value, world)
            result['text'] = writer.write(value, room=MOST_TEXT)
            result['want'] = writer.write(in_kind(given.get('want'), value), room=MOST_TEXT)
            result['tuple'] = has_tuple(value)
            try:
                result['value'] = as_json(value)
            except (TypeError, RecursionError):
                pass    # no `value` at all: it equals nothing a task can want
        else:
            result['complaint'] = world.script.complaint(world)
        result['out'] = world.screen.text()
        let_go(error, program.own)
        meter.forget()
    return json.dumps(result)


def story(number, error, tell=None, alive=None):
    """`error` is what the plain run ended with, as JSON, or empty when there was none, or none is known."""
    program, given = Job.program, Job.checks[number]
    error = json.loads(error) if error else None
    gc.collect()
    told = Story(program, ROOM, tell)
    # The setup may import a file of the player's. That is no part of the story, but it must not run for ever either.
    meter = Meter(program.loops, alive=alive or (lambda: None))
    with World(told.codes, Job.libraries, given.get('setup') or '', f'{Job.seed}:{number}', told.halt) as world:
        vars(world.builtins).update(UNHEARD)
        meter.start([part for code in told.codes.values() for part in every_code(code)])
        world.screen.story = told
        value, stopped = contextvars.copy_context().run(play, world, given, ROOM, told.start)
        if Job.show and given.get('call') and not error:
            show(value, world)
        if stopped and not error and not told.over:
            error = describe(stopped, program, world.space)
        told.finish(error)
        let_go(stopped, program.own)
    return json.dumps({'events': told.events, 'truncated': told.full, 'trouble': told.trouble, 'error': error})


warnings.simplefilter('ignore')    # a warning would go to a console that no player sees
# The driver and the library never change again, so let the collector skip them.
gc.collect()
gc.freeze()
