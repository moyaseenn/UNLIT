"""Everything one check can see or touch, made fresh for it and taken away after:
its names, a screen, a keyboard with the lesson's replies on it, an empty folder
(a real one, in the browser's memory) and the other files of a project.

Most setups are ordinary Python. Two kinds are written as comments instead:

  # Scripted input                 # Memory file names.txt
  # Prompt "Name? "                "Ann\nBo\n"
  "Ann"                            # Save out.txt
                                   # Saved exactly "Ann|Bo"

Each JSON row on the left is one reply; a prompt row is what must be on the
screen by then. On the right a file is supplied, and the program may have to
save another and read it back. The last row names text the file must hold (or,
`# Shown exactly`, the screen must show) down to the spaces nobody can see.

A build has both, values that hang there and somebody who types. There the
setup is ordinary Python, and each reply is a comment of its own: # Typed "50"
"""
import builtins
import io
import json
import os
import random
import shutil
import sys
import time
from importlib.machinery import ModuleSpec
from types import ModuleType
from weakref import ref

from .errors import ERRNO
from .limits import Stop

MOST_SHOWN = 20_000    # characters a program may print
FOLDER = '/flight'

real_open = io.open
real_sleep = time.sleep


class Screen(io.TextIOBase):
    def __init__(self, halt):
        self.halt = halt
        self.parts = []
        self.size = 0
        self.story = None

    def writable(self):
        return True

    def write(self, text):
        if not isinstance(text, str):
            raise TypeError(f'write() argument must be str, not {type(text).__name__}')
        self.size += len(text)
        if self.size > MOST_SHOWN:
            self.halt(Stop('OutputLimit', f'printed more than {MOST_SHOWN:,} characters'))
        self.parts.append(text)
        if self.story:
            self.story.printed(text)
        return len(text)

    def text(self):
        return ''.join(self.parts)


class Keyboard(io.TextIOBase):
    """sys.stdin and input(), both reading the lesson's replies."""

    def __init__(self, replies, prompts, screen):
        self.replies = replies
        self.prompts = prompts    # number of a reply -> all the text on the screen when it is read
        self.screen = screen
        self.used = 0
        self.unasked = False      # was a reply read before its prompt was shown?

    def readable(self):
        return True

    def next_reply(self, prompt=''):
        """The next line typed, or None at the end of the input."""
        if self.used == len(self.replies):
            self.screen.write(prompt)
            return None
        self.screen.parts.append(prompt)
        wanted = self.prompts.get(self.used)
        if wanted is not None and wanted != self.screen.text():
            self.unasked = True
        reply = self.replies[self.used]
        self.used += 1
        if self.screen.story:
            self.screen.story.asked(prompt, reply)
        return reply

    def input(self, prompt='', /):
        reply = self.next_reply(str(prompt))
        if reply is None:
            raise EOFError('EOF when reading a line')
        return reply

    def readline(self, size=-1):
        reply = self.next_reply()
        return '' if reply is None else reply + '\n'

    def read(self, size=-1):
        return ''.join(self)


class Folder:
    """The files of one check, and a note of which were opened, in order."""

    def __init__(self):
        self.opened = []    # (name, for reading?, weak reference to the open file)
        os.makedirs(FOLDER, exist_ok=True)
        os.chdir(FOLDER)
        for left in os.scandir():
            shutil.rmtree(left) if left.is_dir() else os.unlink(left)

    def supply(self, name, text):
        with real_open(name, 'w', encoding='utf-8', newline='') as file:
            file.write(text)
        os.chmod(name, 0o444)

    def open(self, file, mode='r', *rest, **settings):
        try:
            opened = real_open(file, mode, *rest, **settings)
        except OSError as error:
            raise type(error)(ERRNO.get(type(error).__name__, error.errno), error.strerror, error.filename) from None
        self.opened.append((str(file), 'r' in mode and '+' not in mode, ref(opened)))
        return opened

    def read_back(self, name):
        """Was the file written, closed, and then opened again to read?"""
        turns = [reading for opened, reading, _ in self.opened if opened == name]
        return False in turns and turns[-1]

    def still_open(self, name):
        return any(opened == name and not reading and file() and not file().closed for opened, reading, file in self.opened)


class Script:
    """A setup written as comments, taken apart."""

    def __init__(self, setup):
        self.replies, self.prompts = [], {}
        self.source = self.target = None    # (name, text) of the file supplied; name of the file to save
        self.shown = self.saved = None      # the exact text wanted on the screen, or in the saved file
        head, *rows = setup.split('\n')
        self.ordinary = head != '# Scripted input' and not head.startswith('# Memory file ')
        if self.ordinary:
            self.replies = [json.loads(row.removeprefix('# Typed ')) for row in (head, *rows) if row.startswith('# Typed ')]
            return
        if head != '# Scripted input':
            self.source = head.removeprefix('# Memory file '), json.loads(rows.pop(0))
        shown = ''
        for row in filter(None, rows):
            mark, _, rest = row.partition(' ')
            if mark != '#':
                self.replies.append(json.loads(row))
            elif rest.startswith('Prompt '):
                shown += json.loads(rest.removeprefix('Prompt '))
                self.prompts[len(self.replies)] = shown
            elif rest.startswith('Save '):
                self.target = rest.removeprefix('Save ')
            elif rest.startswith('Shown exactly '):
                self.shown = json.loads(rest.removeprefix('Shown exactly '))
            elif rest.startswith('Saved exactly '):
                self.saved = json.loads(rest.removeprefix('Saved exactly '))

    def complaint(self, world):
        """What is wrong although the screen looks right, in plain words. None when all is well."""
        keyboard, folder, screen = world.keyboard, world.folder, world.screen.text().replace('\r\n', '\n')
        if keyboard.unasked or keyboard.used <= max(self.prompts, default=-1):
            return 'The words are right. Show each question, with its last space, before your code reads the reply.'
        if self.shown is not None and not shown_exactly(screen, self.shown):
            return ('Files keep every space, even one just before a line break. The spaces at the ends of your lines '
                    'differ from what this task asks for. Nobody can see them on the screen, so check each space '
                    'your code keeps, adds or removes.')
        if not self.target:
            return None
        source, target = self.source[0], self.target
        if not any(name == source and reading for name, reading, _ in folder.opened):
            return f'Read {source} before you make the new file.'
        if not os.path.exists(target) or folder.still_open(target):
            return f'Write {target} and close it before you read it back.'
        if not folder.read_back(target):
            return f'Open {target} again after you save it, and show what it holds.'
        with real_open(target, encoding='utf-8') as file:
            saved = file.read()
        if screen not in (saved, saved + '\n'):
            return f'The screen and {target} must show the same text.'
        return None if self.saved is None else saved_wrong(saved, self.saved, target)


def as_seen(text):
    """The rows a person sees: without spaces at the ends or empty rows at the bottom."""
    rows = [row.rstrip(' \t') for row in text.split('\n')]
    while rows and not rows[-1]:
        rows.pop()
    return rows


def with_spaces(text):
    """The same, but keeping the spaces nobody sees."""
    rows = text.split('\n')
    while rows and not rows[-1].strip(' \t'):
        rows.pop()
    return rows


def shown_exactly(screen, wanted):
    """False when the unseen spaces differ. A difference that can be seen is for the ordinary comparison."""
    if as_seen(screen) != as_seen(wanted):
        return True
    got, want = with_spaces(screen), with_spaces(wanted)
    if want and want[-1] == want[-1].rstrip(' \t'):
        got[-1] = got[-1].rstrip(' \t')    # the text has ended by then, so a space there is nobody's concern
    return got == want


def saved_wrong(saved, wanted, name):
    """How a saved file differs from the text the task asks for, where the screen cannot show it."""
    if saved == wanted or as_seen(saved) != as_seen(wanted):
        return None
    # One line break after the last line only ends it, as print(..., file=f) does. An empty file has no last line.
    if wanted and not wanted.endswith('\n') and saved == wanted + '\n':
        return None
    more = len(saved) - len(saved.rstrip('\n')) - len(wanted) + len(wanted.rstrip('\n'))
    if with_spaces(saved) != with_spaces(wanted):
        what = f'The spaces at the ends of the lines in {name} differ from what the task asks for.'
    elif not wanted:
        what = f'{name} should be empty when there is nothing to save, but your code writes spaces or a line break into it.'
    elif more > 0:
        what = f'{name} ends with a blank line the task does not ask for.'
    elif more < 0:
        what = f'{name} lacks the line break at its end that the task asks for.'
    else:
        what = f'{name} ends with spaces the task does not ask for.'
    return f'{what} The screen does not show this, so check what your code writes to the file.'


class ProjectFiles:
    """Lets `import price` find the project's price.py, ahead of any library of that name."""

    def __init__(self, codes, builtins):
        self.codes = codes
        self.builtins = builtins

    def find_spec(self, name, path=None, target=None):
        return ModuleSpec(name, self, origin=f'{name}.py') if f'{name}.py' in self.codes else None

    def create_module(self, spec):
        return None

    def exec_module(self, module):
        module.__builtins__ = self.builtins
        exec(self.codes[module.__spec__.origin], module.__dict__)


class World:
    """Use it with `with`: inside, the program's surroundings are in place; after, all is as it was."""

    def __init__(self, codes, libraries, setup, seed, halt):
        self.script = Script(setup)
        self.codes, self.seed = codes, seed
        self.names = '__main__', 'this', *(name.removesuffix('.py') for name in codes)    # `import this` prints only the first time
        # A program may write to a library it imports (math.pi = 3). That must not outlive it.
        self.touched = [module for name in libraries if type(module := sys.modules.get(name)) is ModuleType]
        self.touched += io, time
        self.screen = Screen(halt)
        self.keyboard = Keyboard(self.script.replies, self.script.prompts, self.screen)
        # Its own print, len and all the others, so that even `builtins.len = None` breaks nothing but itself.
        self.builtins = ModuleType('builtins')
        vars(self.builtins).update(vars(builtins))
        self.module = ModuleType('__main__')
        self.space = self.module.__dict__
        self.space |= {'__builtins__': self.builtins, '__file__': 'flight.py'}

    def __enter__(self):
        self.before = [dict(vars(module)) for module in self.touched]
        self.streams = sys.stdin, sys.stdout, sys.stderr
        self.modules = dict(sys.modules)
        for name in self.names:
            sys.modules.pop(name, None)
        sys.modules |= {'__main__': self.module, 'builtins': self.builtins}
        self.finder = ProjectFiles(self.codes, self.builtins)
        sys.meta_path.insert(0, self.finder)
        self.folder = Folder()
        if self.script.source:
            self.folder.supply(*self.script.source)
        sys.stdin, sys.stdout, sys.stderr = self.keyboard, self.screen, io.StringIO()
        self.builtins.input = self.keyboard.input
        self.builtins.open = io.open = self.folder.open
        time.sleep = lambda seconds: real_sleep(min(seconds, 0))    # nobody learns from waiting; a wrong argument still fails
        random.seed(self.seed)
        return self

    def __exit__(self, *_):
        sys.stdin, sys.stdout, sys.stderr = self.streams
        sys.meta_path.remove(self.finder)
        for name in self.names:
            sys.modules.pop(name, None)
        sys.modules |= self.modules
        for module, before in zip(self.touched, self.before):
            space = vars(module)
            for name in space.keys() - before.keys():
                del space[name]
            for name, value in before.items():
                if space.get(name) is not value:
                    space[name] = value
