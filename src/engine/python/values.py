"""Small pictures of Python values for the stage to draw (`Val` in types.ts), and
snapshots that tell when a list, dict, set or object has changed in place.

Looking at a value must never change the program it belongs to. So nothing here
calls the player's own methods, except a __repr__ that is plainly harmless (the
story decides that and passes `may_ask`).
"""
import re
import sys
from collections import deque
from itertools import islice
from operator import is_
from types import BuiltinFunctionType, FunctionType, MemberDescriptorType, MethodType, ModuleType, NoneType
from weakref import ref

from .limits import depth

MOST_TEXT = 120     # characters of `r`
MOST_ITEMS = 16     # items of a list, tuple or set
MOST_PAIRS = 12     # pairs of a dict, fields of an object
MOST_DEEP = 12      # lists in lists in lists: enough for a linked list of twelve
MOST_VALUES = 300   # values in one picture, all levels together
MOST_SEEN = 500     # items of one container compared to notice a change in place
MOST_HOLDERS = 200  # containers followed below one name for the same reason
MOST_CALLS = 100    # calls inside calls that a __repr__ of the player's may need

UNSAID = re.compile(r' at 0x[0-9a-f]+|__main__\.|[\w.]+\.<locals>\.')    # parts of a repr that say nothing to a player
FUNCTIONS = FunctionType, BuiltinFunctionType, MethodType
METHODS = *FUNCTIONS, classmethod, staticmethod, property, MemberDescriptorType    # the last is what __slots__ makes
UNCHANGING = {NoneType, bool, int, float, complex, str, bytes, range, ModuleType, *FUNCTIONS}
SEQUENCES = (list, 'list'), (deque, 'list'), (tuple, 'tuple'), (set, 'set'), (frozenset, 'set')
BRACKETS = {list: '[]', tuple: '()', set: '{}', frozenset: '{}', dict: '{}'}


def clip(text):
    return text if len(text) <= MOST_TEXT else text[:MOST_TEXT - 1] + '…'


def plain_name(qualname):
    """`Lamp.add`, or `helper` where Python says `solve.<locals>.helper`."""
    return qualname.rpartition('<locals>.')[2]


def is_a(value, kinds):
    """isinstance() by the real type alone, so that no __class__ or __getattribute__ of the player's is asked."""
    return issubclass(type(value), kinds)


def sequence(value):
    """(word, length, iterator) of a list, tuple, set or deque, past any method a subclass overrides."""
    for base, word in SEQUENCES:
        if is_a(value, base):
            return word, base.__len__(value), base.__iter__(value)
    return None


def size(value):
    """How many things a list, dict or the like holds. 0 for everything else."""
    found = sequence(value)
    return found[1] if found else dict.__len__(value) if is_a(value, dict) else 0


def fields(value):
    """The data an object or class holds itself, read without running a __getattr__ or a property."""
    found = {}
    if is_a(value, type):
        found = {name: item for name, item in type.__dict__['__dict__'].__get__(value).items()
                 if not is_a(item, METHODS)}
    else:
        for kind in type(value).__mro__:
            slots = kind.__dict__.get('__slots__', ())
            for name in (slots,) if isinstance(slots, str) else slots:
                try:
                    found[name] = object.__getattribute__(value, name)
                except AttributeError:
                    pass
        try:
            found |= object.__getattribute__(value, '__dict__')
        except (AttributeError, TypeError):
            pass
    return {name: item for name, item in found.items() if not str(name).startswith('__')}


class Painter:
    """Turns values into `Val`s. One painter per story, so numbers stay the same all through it."""

    def __init__(self, own, may_ask):
        self.own = own            # names of the modules the player wrote
        self.may_ask = may_ask    # is every __repr__ in them harmless?
        self.numbered = {}        # address -> (number, the object or a weak reference to it)
        self.count = 0            # numbers given out
        self.painted = 0          # values painted, a measure of how big the story has become

    def number(self, value):
        """The same number for the same object. Python reuses addresses, so an address alone won't do."""
        number, kept = self.numbered.get(id(value), (0, None))
        if number and (kept() if type(kept) is ref else kept) is value:
            return number
        try:
            kept = ref(value)
        except TypeError:
            kept = value    # a list or dict takes no weak reference; the story is short, so keep it
        self.count += 1
        self.numbered[id(value)] = self.count, kept
        return self.count

    def paint(self, value):
        self.left = MOST_VALUES
        return self.val(value, ())

    def val(self, value, around):
        """`around` holds the addresses of the containers this value was reached through."""
        self.left -= 1
        self.painted += 1
        kind = type(value)
        if value is None:
            return {'t': 'none', 'r': 'None'}
        val = {'t': 'other', 'r': clip(self.write(value, around))}
        for base, word in (bool, 'bool'), (int, 'int'), (float, 'float'), (str, 'str'), (FUNCTIONS, 'fn'):
            if is_a(value, base):
                val['t'] = word
                if kind.__module__ in self.own:
                    val['cls'] = plain_name(kind.__qualname__)
                return val
        found = sequence(value)
        own_class = is_a(value, type) and value.__module__ in self.own
        if found:
            val['t'] = found[0]
        elif is_a(value, dict):
            val['t'] = 'dict'
        elif kind.__module__ in self.own or is_a(value, BaseException):
            val['t'] = 'obj'
        if kind not in BRACKETS:
            val['cls'] = plain_name(kind.__qualname__)
        if val['t'] == 'other' and not own_class:
            return val

        val['id'] = self.number(value)
        if id(value) in around or len(around) == MOST_DEEP or self.left <= 0:
            return val
        around = *around, id(value)
        if found:
            _, held, items = found
            sent = val['xs'] = [self.val(item, around) for item in islice(items, MOST_ITEMS) if self.left > 0]
        else:
            pairs, name_of = (value, self.write) if val['t'] == 'dict' else (fields(value), str)
            held = dict.__len__(pairs)
            sent = val['kv'] = [[clip(name_of(name)), self.val(item, around)]
                                for name, item in islice(dict.items(pairs), MOST_PAIRS) if self.left > 0]
        if held > len(sent):
            val['n'] = held
        return val

    def write(self, value, around=(), room=MOST_TEXT):
        """repr(value), except that it stops soon after `room` characters: a list of a
        million items must not cost a million reprs at every step of the story."""
        kind = type(value)
        if is_a(value, int) and int.bit_length(value) > 4000:
            return f'<a number with about {int(int.bit_length(value) * 0.30103) + 1} digits>'
        if kind in (str, bytes):
            return repr(value[:room + 1])
        if is_a(value, FUNCTIONS):
            word = {FunctionType: 'function', MethodType: 'method'}.get(kind, 'built-in function')
            return f'<{word} {plain_name(value.__qualname__)}>'
        if kind is ModuleType:
            return f"<module '{value.__name__}'>"
        if kind in UNCHANGING:
            return repr(value)
        if id(value) in around:
            return {list: '[...]', dict: '{...}', tuple: '(...)'}.get(kind, '...')
        maker = next(base for base in kind.__mro__ if '__repr__' in base.__dict__)
        ours = maker.__module__ in self.own
        if maker is object or ours and not self.may_ask:
            return f'<{plain_name(kind.__qualname__)} object>'
        if not ours and size(value) > (0 if maker in BRACKETS or not self.may_ask else MOST_SEEN):
            return self.write_items(value, (*around, id(value)), room, maker)
        deepest = sys.getrecursionlimit()
        try:
            # A __repr__ that never ends has to fail here, well before the browser's own stack is full.
            sys.setrecursionlimit(depth() + MOST_CALLS)
            return UNSAID.sub('', repr(value)[:4 * room])    # room enough, even when all of it but a quarter says nothing
        except Exception:
            return f'<{plain_name(kind.__qualname__)} object>'
        finally:
            sys.setrecursionlimit(deepest)

    def write_items(self, value, around, room, maker):
        kind, parts = type(value), []
        pairs = dict.items(value) if is_a(value, dict) else zip(sequence(value)[2])
        for pair in pairs:
            parts.append(': '.join([self.write(item, around, max(room, 0)) for item in pair]))
            room -= len(parts[-1]) + 2
            if room < 0:
                break
        start, end = next((pair for base, pair in BRACKETS.items() if is_a(value, base)), '[]')
        if kind is not set and maker not in (list, tuple, dict):    # Counter({'a': 1}), deque([1, 2])
            start, end = f'{kind.__name__}({start}', f'{end})'
        comma = ',' if maker is tuple and len(parts) == 1 else ''
        return start + ', '.join(parts) + comma + end


def inside(value, own):
    """How many things a value holds and the first of them; None when it cannot change."""
    if type(value) in UNCHANGING or is_a(value, type) and value.__module__ not in own:
        return None
    found = sequence(value)
    if found:
        return found[1], tuple(islice(found[2], MOST_SEEN))
    held = value if is_a(value, dict) else fields(value)
    return dict.__len__(held), (*islice(dict.keys(held), MOST_SEEN), *islice(dict.values(held), MOST_SEEN))


class Snapshot:
    """What a value held when we last looked, compared by identity, so no __eq__ of the player's runs."""

    __slots__ = 'value', 'own', 'held', 'below'

    def __init__(self, value, own, seen=None):
        self.value = value
        self.own = own
        self.held = inside(value, own)
        self.below = []
        if self.held:
            seen = {id(value)} if seen is None else seen
            for item in self.held[1]:
                if type(item) not in UNCHANGING and id(item) not in seen and len(seen) < MOST_HOLDERS:
                    seen.add(id(item))
                    self.below.append(Snapshot(item, own, seen))

    def still(self, value):
        """True while the name holds the same object and nothing below it has changed."""
        if value is not self.value:
            return False
        if self.held is None:
            return True
        size, items = inside(value, self.own)
        return (size == self.held[0] and len(items) == len(self.held[1]) and all(map(is_, items, self.held[1]))
                and all(part.still(part.value) for part in self.below))
