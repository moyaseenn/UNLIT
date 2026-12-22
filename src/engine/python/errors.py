"""Says what went wrong, in the shape of `RunError` in types.ts: Python's own words,
the place in the player's code, and `detail`, the facts an explainer would ask for.

Keys of `detail`, each there only when it is known:
  name, near       the name nobody made, and the closest one that exists
  import, outside  'yes': the name is a library to import / exists at the top of the file
  op, left, right  an operation and the types on its two sides
  type             the type of the value at fault
  attr             what was asked of it after the dot
  wants, given     types or counts: what was needed, what arrived
  index, length    where a list, tuple or text was read, and how long it is
  key              the missing key, as Python writes it
  value            the text or number that could not be used
  fn, missing      the function called, and the arguments it did not get
  after, opener    what needs an indented block, and its line
  indent, expected spaces at the start of the line: how many, how many would do
  hint             Python's own suggestion in a syntax error
  loop             'for' or 'while': the loop that never ended
"""
import ast
import builtins
import os
import re
import sys
import traceback
from itertools import islice

from .limits import Stop
from .values import fields
from .weave import column, units

# Python in a browser numbers its file errors differently. These are the numbers a laptop shows.
ERRNO = {'FileNotFoundError': 2, 'PermissionError': 13, 'FileExistsError': 17, 'NotADirectoryError': 20, 'IsADirectoryError': 21}

FACTS = [re.compile(pattern) for pattern in (
    r"unsupported operand type\(s\) for (?P<op>\S+)(?: or pow\(\))?: '(?P<left>.+?)' and '(?P<right>.+?)'",
    r"can only concatenate (?P<left>\w+) \(not \"(?P<right>.+?)\"\) to \w+",
    r"can't multiply sequence by non-int of type '(?P<right>.+?)'",
    r"'(?P<op>.+?)' not supported between instances of '(?P<left>.+?)' and '(?P<right>.+?)'",
    r"bad operand type for (?:unary )?(?P<op>\S+?):? '(?P<type>.+?)'",
    r"(?P<type>\w+) indices must be (?P<wants>int)egers.*?, not '?(?P<given>\w+)",
    r"sequence item (?P<index>\d+): expected (?P<wants>\w+) instance, (?P<given>\w+) found",
    r"(?P<fn>[\w.]+)\(\) missing \d+ required \S+ arguments?: (?P<missing>.+)",
    r"(?P<fn>[\w.]+)\(\) takes (?P<wants>.+?) (?:positional )?arguments? (?:but |\()(?P<given>\d+)",
    r"(?P<fn>[\w.]+)\(\) got an unexpected keyword argument '(?P<name>.+?)'(?:. Did you mean '(?P<near>.+?)')?",
    r"(?P<fn>[\w.]+)\(\) got multiple values for argument '(?P<name>.+?)'",
    r"(?P<fn>[\w.]+)\(\) argument must be (?P<wants>.+?), not '?(?P<given>\w+)",
    r"object of type '(?P<type>.+?)' has no (?P<fn>len)\(\)",
    r"(?:argument of type|cannot unpack non-iterable|unhashable type:|cannot use) '?(?P<type>\w+)",
    r"'(?P<type>.+?)' object ",
    r"invalid literal for (?P<fn>int)\(\) with base \d+: (?P<value>.+)",
    r"could not convert string to (?P<fn>float): (?P<value>.+)",
    r"too many values to unpack \(expected (?P<wants>\d+)(?:, got (?P<given>\d+))?",
    r"not enough values to unpack \(expected (?:at least )?(?P<wants>\d+), got (?P<given>\d+)",
    r"(?P<fn>max|min)\(\) iterable argument is empty",
)]
# Libraries a beginner may be looking for when a name in an import is misspelled.
LIBRARIES = '''math random json csv statistics collections heapq bisect itertools functools string re time datetime
    decimal fractions copy enum dataclasses typing operator textwrap calendar os sys io'''.split()
# What may be worked out again after an error without running anything of the player's.
QUIET = (ast.Name, ast.Constant, ast.Subscript, ast.Attribute, ast.Slice, ast.BinOp, ast.UnaryOp, ast.operator, ast.unaryop,
         ast.expr_context)


def first_words(error):
    """The message, first line only, as Python on a laptop would write it, and without paths."""
    kind = type(error).__name__
    if isinstance(error, SystemExit):
        return 'the program ended itself before the check could call it'
    try:
        text = str(error)
    except Exception:
        text = ''
    if kind in ERRNO:
        text = re.sub(r'^\[Errno \d+\]', f'[Errno {ERRNO[kind]}]', text)
    if isinstance(error, ImportError):
        text = re.sub(r' \([^()]*\)$', '', text)
    return text.partition('\n')[0]


def closest(name, names):
    """Python's own idea of the nearest name, the one behind its `Did you mean`."""
    import _suggestions
    return _suggestions._generate_suggestions(sorted({other for other in names if isinstance(other, str)}), name)


def spaces(line):
    return len(line) - len(line.lstrip())


def syntax(error, text):
    """An error found before anything ran."""
    # Formatting the error is when Python looks for a mistyped keyword, and corrects the place.
    told = traceback.TracebackException(type(error), error, None)
    list(told.format_exception_only())
    message, line = told.msg, int(told.lineno or 1)
    rows = text.split('\n')
    row = rows[line - 1] if line <= len(rows) else ''
    start, end = int(told.offset or 1), int(told.end_offset or 0)
    if told.end_lineno and int(told.end_lineno) > line:
        end = len(row) + 1
    if end <= start:    # Python names only the start of an open bracket or quote, and little at all of an indent
        start, end = (1, max(spaces(row), 1) + 1) if isinstance(error, IndentationError) else (start, start + 1)
    found = {'kind': type(error).__name__, 'message': message, 'line': line}
    detail = {}
    if isinstance(error, IndentationError) and not isinstance(error, TabError):
        detail['indent'] = str(spaces(row))
        block = re.match(r"expected an indented block after (?:'(\w+)' statement|(\w+) definition) on line (\d+)", message)
        above = [spaces(other) for other in rows[:line - 1] if other.strip() and not other.lstrip().startswith('#')]
        if block:
            opener = int(block[3])
            detail |= {'after': block[1] or block[2], 'opener': block[3], 'expected': str(spaces(rows[opener - 1]) + 4)}
        elif message.startswith('unindent'):
            levels = []
            for width in above:
                levels = [level for level in levels if level < width] + [width]
            detail['expected'] = ' or '.join(map(str, levels))
        else:
            detail['expected'] = str(above[-1] if above else 0)
    mistyped = re.search(r"Did you mean '(\w+)'\?$", message)
    if mistyped:
        detail |= {'name': row[start - 1:end - 1], 'near': mistyped[1]}
    hint = re.search(r'((?:Did you mean|Maybe you meant|Perhaps you forgot) .+)', message)
    if hint:
        detail['hint'] = hint[1]
    start, end = units(row[:start - 1]) + 1, units(row[:end - 1]) + 1
    found |= {'col': start, 'endCol': max(end, start + 1)}    # an error at the end of a line still needs a place to point at
    return found | ({'detail': detail} if detail else {})


def players_entry(error, files):
    """The innermost traceback entry that is in the player's own code."""
    entry, found = error.__traceback__, None
    while entry:
        if entry.tb_frame.f_code.co_filename in files:
            found = entry
        entry = entry.tb_next
    return found


def place_of(entry):
    """(line, end line, column, end column) of the very expression that failed."""
    return next(islice(entry.tb_frame.f_code.co_positions(), entry.tb_lasti // 2, None))


def value_of(node, frame):
    """The value of an expression, worked out again; raises if that could run code of the player's."""
    if not all(isinstance(part, QUIET) for part in ast.walk(node)):
        raise ValueError
    return eval(compile(ast.Expression(node), 'look', 'eval'), frame.f_globals, dict(frame.f_locals))


def looked_up(entry, program):
    """For a failed x[i]: the values of x and i."""
    place = place_of(entry)
    for node in ast.walk(program.trees[entry.tb_frame.f_code.co_filename]):
        if isinstance(node, ast.Subscript) and (node.lineno, node.end_lineno, node.col_offset, node.end_col_offset) == place:
            return value_of(node.value, entry.tb_frame), value_of(node.slice, entry.tb_frame)
    raise LookupError


def details(error, entry, program, space):
    """The facts for `detail`. `entry` is None when the check itself failed, before any line of the player's."""
    words = first_words(error)
    detail, near = {}, None
    if isinstance(error, TypeError | ValueError):
        detail = next((found.groupdict() for found in (fact.search(words) for fact in FACTS) if found), {})
        if detail.get('missing'):
            detail['missing'] = ', '.join(re.findall(r"'(.+?)'", detail['missing']))
        if words.startswith('can only concatenate'):
            detail['op'] = '+'
        if words.startswith("can't multiply"):
            detail |= {'op': '*', 'left': 'sequence'}
    elif isinstance(error, UnboundLocalError):
        name = words.split("'")[1]
        detail = {'name': name, 'outside': 'yes' if name in space else None}
    elif isinstance(error, NameError) and error.name:
        around = entry.tb_frame.f_locals if entry else {}
        detail = {'name': error.name, 'import': 'yes' if error.name in sys.stdlib_module_names else None}
        near = (f'self.{error.name}' if error.name in fields(around.get('self')) else
                closest(error.name, [name for name in (*space, *around, *dir(builtins)) if not name.startswith('__')]))
    elif isinstance(error, AttributeError) and error.name:
        owner = error.obj
        detail = {'type': type(owner).__name__, 'attr': error.name, 'name': getattr(owner, '__name__', None)}
        near = closest(error.name, [name for name in dir(owner) if not name.startswith('_')])
    elif isinstance(error, KeyError) and error.args:
        detail['key'] = repr(error.args[0])
        if entry and isinstance(error.args[0], str):
            found = closest(error.args[0], looked_up(entry, program)[0])
            near = found and repr(found)
    elif isinstance(error, IndexError) and words.startswith('pop from'):
        detail = {'type': words.split()[-1], 'length': '0'}
    elif isinstance(error, IndexError) and entry:
        row, index = looked_up(entry, program)
        detail = {'type': type(row).__name__, 'index': repr(index), 'length': str(len(row))}
    elif isinstance(error, ImportError) and error.name:
        detail['name'] = error.name_from or error.name
        near = closest(detail['name'], dir(sys.modules[error.name]) if error.name_from else (*LIBRARIES, *space))
    elif isinstance(error, OSError) and error.filename:
        detail['name'] = str(error.filename)
        near = closest(detail['name'], os.listdir())
    elif isinstance(error, RecursionError) and entry:
        detail['fn'] = entry.tb_frame.f_code.co_name
    return {key: value for key, value in (detail | {'near': detail.get('near') or near}).items() if value}


def describe(error, program, space):
    """Any exception, as a RunError. `space` holds the names at the top of the player's program."""
    entry = players_entry(error, program.files)
    if isinstance(error, Stop):
        found = {'kind': error.kind, 'message': error.message, 'line': error.line, 'file': error.file}
        detail = error.detail
    else:
        found = {'kind': type(error).__name__, 'message': first_words(error)}
        # 'a' * 10 ** 10 has more letters than the browser's Python can count, let alone store.
        if isinstance(error, MemoryError) or 'index-sized integer' in found['message']:
            found = {'kind': 'MemoryLimit', 'message': 'out of memory'}
        try:
            detail = details(error, entry, program, space)
        except Exception:
            detail = {}    # the facts are a kindness; without them the message still stands
    if entry and not found.get('line'):
        file = found['file'] = entry.tb_frame.f_code.co_filename
        found['line'] = entry.tb_lineno
        line, end_line, start, end = place_of(entry)
        if line == entry.tb_lineno and start is not None:
            row = program.files[file].split('\n')[line - 1]
            found['col'] = column(row, start) + 1
            found['endCol'] = (column(row, end) if end_line == line else units(row)) + 1
    elif not entry and detail.get('fn'):
        found['line'] = program.line_of(detail['fn'])    # the call never got in: point at the `def`
    if found.get('file') == program.main:
        del found['file']
    if detail:
        found['detail'] = detail
    return {key: value for key, value in found.items() if value is not None}
