"""Stops a program that would never stop by itself, and counts its work.

Python tells us each time one of the player's lines is about to run
(sys.monitoring, well under a microsecond a line). We count, look at the clock
now and then, and when it has gone on for too long we watch a little longer to
see which loop is going round, so the player can be told the line.
"""
import ast
import sys
from time import perf_counter

MOST_LINES = 2_000_000
MOST_SECONDS = 4.0  # of its own (see Clock)
GLANCE = 256        # lines before the first look at the clock
WATCH = 20_000      # lines watched at the end, to find the loop
GAP = 0.02          # seconds between two looks that still count as the program's own
WALL = 4            # times as long it may take by the clock on the wall
SPEAK = 0.5         # seconds between two signs of life

TOOL = 3
monitoring = sys.monitoring
events = monitoring.events
# Calls are watched too: without that Python does not report the only line of a lambda, or of a `def` on one line.
COUNTED = events.LINE | events.JUMP | events.PY_START
LOOPS = ast.For, ast.AsyncFor, ast.While, ast.ListComp, ast.SetComp, ast.DictComp, ast.GeneratorExp


class Stop(BaseException):
    """A limit was reached. Not an Exception, so the player's `except Exception` lets it pass."""

    def __init__(self, kind, message, line=None, file=None, **detail):
        super().__init__(message)
        self.kind, self.message, self.line, self.file, self.detail = kind, message, line, file, detail


def every_code(code):
    """A compiled file and all the functions, classes and lambdas inside it."""
    yield code
    for part in code.co_consts:
        if hasattr(part, 'co_consts'):
            yield from every_code(part)


def loops_in(tree):
    """(first line, last line, word) of every loop, the smallest first."""
    found = [(node.lineno, node.end_lineno, 'while' if isinstance(node, ast.While) else 'for')
             for node in ast.walk(tree) if isinstance(node, LOOPS)]
    return sorted(found, key=lambda loop: loop[1] - loop[0])


def depth():
    """How many frames are in use where this is called."""
    frame, count = sys._getframe(1), 0
    while frame:
        frame, count = frame.f_back, count + 1
    return count


def listen(callbacks):
    """Take over all of Python's reports: {event name: callback}. The rest go silent."""
    if monitoring.get_tool(TOOL) is None:
        monitoring.use_tool_id(TOOL, 'unlit')
    everywhere = 0
    for name in ('LINE', 'JUMP', 'PY_START', 'PY_RESUME', 'PY_RETURN', 'PY_YIELD', 'PY_THROW', 'PY_UNWIND', 'RAISE'):
        monitoring.register_callback(TOOL, getattr(events, name), callbacks.get(name))
        # These three cannot be asked of one piece of code, only of all of Python.
        if name in callbacks and name in ('PY_THROW', 'PY_UNWIND', 'RAISE'):
            everywhere |= getattr(events, name)
    monitoring.set_events(TOOL, everywhere)


class Clock:
    """How long the program really ran, as well as a browser can tell.

    Judges of programs count the time a program had for itself, because the clock on the wall goes on while a busy
    laptop does something else (docs/research/real/busy-laptop.md). A browser only has the one on the wall. But we look
    at it every few milliseconds, so a longer gap is the laptop, and only its beginning counts. The wall has the last
    word, much later: a program whose every step is slow has long gaps too.
    """

    def __init__(self, seconds, gap=GAP):
        self.most = seconds
        self.gap = gap    # whoever looks more often knows better what was the laptop
        self.spent = 0.0
        self.began = self.last = perf_counter()

    def look(self):
        """Gives the seconds since the last look."""
        now = perf_counter()
        gap, self.last = now - self.last, now
        self.spent += min(gap, self.gap)
        return gap

    def up(self):
        return self.spent > self.most or self.last - self.began > self.most * WALL


class Meter:
    """Counts lines for one check, stops it at a limit, and notices a function that calls itself."""

    def __init__(self, loops, lines=MOST_LINES, seconds=MOST_SECONDS, alive=lambda: None):
        self.loops = loops
        self.alive = alive    # called twice a second: the program runs, and it can still be stopped from here
        self.most = lines
        self.clock = Clock(seconds)
        self.spoke = self.clock.last
        self.step = GLANCE
        self.stack = self.mover = None
        self.left = WATCH
        self.stop = None
        self.recursive = False
        # Plain numbers in closures, because these two run millions of times.
        count, due = 0, min(GLANCE, lines)
        one_line = {}

        def line(code, number):
            nonlocal count, due
            count += 1
            if count >= due:
                due = self.look(count)

        def jump(code, start, end):
            """A loop on one line starts no new line when it goes round, so it is counted here."""
            nonlocal count, due
            spot = id(code), start
            if spot not in one_line:
                lines = [position[0] for position in code.co_positions()]
                one_line[spot] = end <= start and lines[start // 2] == lines[end // 2]
            if not one_line[spot]:
                return monitoring.DISABLE
            count += 1
            if count >= due:
                due = self.look(count)

        def halt(stop):
            """Something else ran out (the screen). From here on every line raises it again,
            so a bare `except:` cannot carry on regardless."""
            nonlocal due
            self.stop, due = stop, 0
            raise stop

        self.line, self.jump, self.halt = line, jump, halt
        self.count = lambda: count

    def start(self, codes, recursion=False):
        listen({'LINE': self.line, 'JUMP': self.jump} | ({'PY_START': self.enter} if recursion else {}))
        for code in codes:
            monitoring.set_local_events(TOOL, code, COUNTED)

    def enter(self, code, offset):
        frame = sys._getframe(1).f_back
        while frame and not self.recursive:
            self.recursive = frame.f_code is code
            frame = frame.f_back
        return monitoring.DISABLE if self.recursive else None

    def look(self, count):
        """Give back the count at which to look again, or stop the program."""
        if self.stop:
            raise self.stop
        gap = self.clock.look()
        if self.clock.last - self.spoke > SPEAK:
            self.spoke = self.clock.last
            self.alive()
        if self.stack is None:
            if count < self.most and not self.clock.up():
                # Lines can be slow (sorting a long list, say), so look about every 10 ms, not every so many lines.
                self.step = min(self.step * 2, 16384) if gap < 0.01 else max(self.step // 4, 1)
                return min(count + self.step, self.most)
            self.begin_to_watch(sys._getframe(2), count)
        else:
            self.watch(sys._getframe(2))
        return count + 1

    def begin_to_watch(self, frame, count):
        # What is said about it later has to be true, so it is the number of lines that really ran. Few and slow ones are told in seconds.
        self.long = f'{count:,} lines' if count >= 1000 else f'{self.clock.last - self.clock.began:.0f} seconds'
        self.clock = Clock(self.clock.most / 4)
        frames = []
        while frame:
            frames.append(frame)
            frame = frame.f_back
        self.stack = {frame: (place, set()) for place, frame in enumerate(reversed(frames))}
        self.lowest = len(frames)

    def watch(self, frame):
        """The loop is in the outermost call that still moves, and holds every line that ran there."""
        self.left -= 1
        if frame in self.stack:
            place, seen = self.stack[frame]
            seen.add(frame.f_lineno)
            if place < self.lowest:
                self.lowest, self.mover, self.seen = place, frame, seen
        if self.left > 0 and not self.clock.up():
            return
        detail = {}
        line = frame.f_lineno
        if self.mover:
            frame, line = self.mover, self.mover.f_lineno
            for first, last, word in self.loops.get(frame.f_code.co_filename, ()):
                if first <= min(self.seen) and max(self.seen) <= last:
                    line, detail = first, {'loop': word}
                    break
        self.stop = Stop('TimeLimit', f'still running after {self.long}', line, frame.f_code.co_filename, **detail)
        raise self.stop

    def forget(self):
        """Let go of the frames that were watched, the innermost first (see let_go in driver.py)."""
        self.mover = None
        while self.stack:
            self.stack.popitem()
