"""Some tasks ask for a way of working and not only for the answer: a binary search,
a merge sort, turns taken from the front of a queue. For those the check's call is
watched while it runs. What the player is told is in rules.ts.
"""
import ast
import heapq
import sys
from collections import Counter, deque


class CountedList(list):
    """A list that counts how many of its items are read, copies and scans included."""

    reads = 0

    def __getitem__(self, key):
        found = super().__getitem__(key)
        self.reads += len(found) if isinstance(key, slice) else 1
        return found

    def __iter__(self):
        for item in super().__iter__():
            self.reads += 1
            yield item

    def __reversed__(self):
        for item in super().__reversed__():
            self.reads += 1
            yield item

    def __contains__(self, wanted):
        return any(item == wanted for item in self)

    def copy(self):
        return self[:]

    def index(self, wanted, start=0, stop=sys.maxsize):
        for place in range(*slice(start, stop).indices(len(self))):
            if self[place] == wanted:
                return place
        raise ValueError('list.index(x): x not in list')

    def count(self, wanted):
        return sum(item == wanted for item in self)


def halves(items):
    """Every list a merge sort is given on the way down, the single items included."""
    yield items
    if len(items) > 1:
        middle = len(items) // 2
        yield from halves(items[:middle])
        yield from halves(items[middle:])


def watched(method, call, space, files):
    """(the value of the call, whether it was reached the way `method` asks). The calls of these tasks
    have plain values as arguments, so they can be made here with a list that counts its reads."""
    node = ast.parse(call, mode='eval').body
    function = eval(compile(ast.Expression(node.func), 'check', 'eval'), space)
    given = [ast.literal_eval(argument) for argument in node.args]

    if method == 'integer':
        value = function(*given)
        return value, type(value) is int
    if method == 'unchanged':
        before = given[0][:]
        value = function(*given)
        return value, given[0] == before
    if method in ('lower', 'bounds', 'departure'):
        given[0] = row = CountedList(given[0])
        # A binary search probes len.bit_length() items. It may read each up to three times, for <, == and >.
        budget = (3 * len(row).bit_length() + 1) * (2 if method == 'bounds' else 1)
        value = function(*given)
        return value, row.reads <= budget

    wanted = sorted(halves(given[0][:])) if method == 'halves' else []
    turns = sum(given[0]) if method == 'turns' else 0
    pops = min(len(given[0]), max(given[1], 0)) if method == 'heap' else 0
    seen, parts = Counter(), []

    def for_player(frame):
        """A sort inside a library is the player's when the player called that library, not when a setup did."""
        while frame and frame.f_code.co_filename not in ('setup', 'check'):
            if frame.f_code.co_filename in files:
                return True
            frame = frame.f_back
        return False

    def observe(frame, event, what):
        inside_heapq = frame.f_globals.get('__name__') == 'heapq'
        if event == 'call':
            seen['heapq'] += inside_heapq
            seen['nsmallest'] += frame.f_code is heapq.nsmallest.__code__
            if method == 'halves' and frame.f_code is function.__code__ and len(parts) <= len(wanted):
                part = frame.f_locals.get(frame.f_code.co_varnames[0])
                if type(part) is list:
                    parts.append(part[:])
        elif event == 'c_call':
            seen['heapq'] += what.__module__ in ('_heapq', 'heapq')
            if what is sorted or what.__name__ == 'sort' and isinstance(what.__self__, list):
                # nsmallest sorts a short row itself, and choosing nsmallest is what the heap task wants.
                seen['sort'] += for_player(frame) and not (method == 'heap' and inside_heapq)
            elif frame.f_code.co_filename in files:
                seen['heappop'] += what is heapq.heappop
                seen['popleft'] += what.__name__ == 'popleft' and isinstance(what.__self__, deque)

    sys.setprofile(observe)
    try:
        value = function(*given)
    finally:
        sys.setprofile(None)

    if method == 'turns':
        fits = seen['popleft'] == turns
    elif method == 'settle':
        # The start may be settled before the first pop. Every other stop is one; popping old offers is fine.
        fits = type(value) is list and len(value) == 2 and type(value[1]) is list and seen['heappop'] >= len(value[1]) - 1
    else:
        fits = not seen['sort']
        if method == 'sift':
            fits = fits and not seen['heapq']
        if method == 'heap' and pops:
            fits = fits and (seen['nsmallest'] > 0 or seen['heappop'] >= pops)
        if method == 'halves':
            fits = fits and sorted(parts) == wanted
    return value, fits
