"""Rewrites a copy of the player's program so that it tells what it does.

    total = 0                   __line__(0); total = 0
    for w in crates:            __line__(1)
                                for w in __read__(crates, …):
        if w > 9:                   __line__(2)
                                    if __tested__(True if __calc__(__read__(w, …) > 9, …) else False, 3):

Each hook gives back what it was given (`__line__` gives nothing), so the program
still does what it did. What travels along says where in the text the part stands.

Some things are left as they are: a function's own name in a call, values that are
written out (`-1`, `[1, 2]`), parts that run over the end of a line, and what a
lambda or a comprehension does for each item, in names that no one else sees.
"""
import ast

LINE, READ, CALC, TESTED = '__line__', '__read__', '__calc__', '__tested__'    # with fewer underscores a class would rename them
# The hooks while nobody listens.
UNHEARD = {LINE: lambda number: None} | dict.fromkeys((READ, CALC, TESTED), lambda value, spot: value)

FUNCTION = ast.FunctionDef, ast.AsyncFunctionDef
COMPREHENSION = ast.ListComp, ast.SetComp, ast.DictComp
WRITTEN_OUT = ast.Constant, ast.List, ast.Tuple, ast.Set, ast.Dict, ast.UnaryOp, ast.unaryop, ast.expr_context


def units(text):
    """The length of a text as the editor counts it, where an emoji is two."""
    return len(text.encode('utf-16-le')) // 2


def column(row, offset):
    """Python counts the columns of a line in bytes."""
    return units(row.encode()[:offset].decode(errors='ignore'))


def first_line(node):
    if isinstance(node, ast.match_case):
        return node.pattern.lineno
    return min([node.lineno, *(maker.lineno for maker in getattr(node, 'decorator_list', ()))])


def does_nothing(node):
    """Is this a statement that Python has dealt with before the program runs?"""
    return (isinstance(node, (ast.Global, ast.Nonlocal)) or isinstance(node, ast.AnnAssign) and not node.value
            or isinstance(node, ast.ImportFrom) and node.module == '__future__')


def own_parts(node):
    """The expressions of a statement itself: not the statements in its body, nor what only
    lambdas and comprehensions do inside."""
    for part in ast.iter_child_nodes(node):
        if not isinstance(part, (ast.stmt, ast.ExceptHandler, ast.match_case)):
            yield part
            if not isinstance(part, (ast.Lambda, ast.GeneratorExp, *COMPREHENSION)):
                yield from own_parts(part)


def names_set(node):
    """The names a statement writes to itself: x = …, x += …, x[0] = …, x.y = …, for x, with … as x, import, def."""
    if isinstance(node, (*FUNCTION, ast.ClassDef)):
        return {node.name}
    if isinstance(node, (ast.Import, ast.ImportFrom)):
        return {alias.asname or alias.name.partition('.')[0] for alias in node.names}
    if isinstance(node, ast.ExceptHandler):
        return {node.name}
    if isinstance(node, ast.match_case):
        return {part.name for part in ast.walk(node.pattern) if isinstance(part, (ast.MatchAs, ast.MatchStar))}
    names = set()
    for part in own_parts(node):
        if isinstance(part, (ast.Name, ast.Subscript, ast.Attribute)) and isinstance(part.ctx, ast.Store):
            while isinstance(part, (ast.Subscript, ast.Attribute)):
                part = part.value
            if isinstance(part, ast.Name):
                names.add(part.id)
    return names


class Place:
    """One statement, or all the statements on one line."""

    def __init__(self, node):
        definition = isinstance(node, (*FUNCTION, ast.ClassDef))
        body = getattr(node, 'cases', None) or getattr(node, 'body', None)
        self.line = first_line(node)
        self.kind = type(node).__name__.lower() if body and not definition else ''    # 'for', 'while', 'if', 'with', …
        self.last = (body[-1].body[-1] if self.kind == 'match' else body[-1]).end_lineno if self.kind else self.line
        self.sets = names_set(node)    # names written by the statement, or by the first line of a block
        self.body_sets = set()         # names written by a body on the same line
        self.body_col = None           # where that body starts
        self.mixed = False             # has a comprehension, whose own variable is in view halfway
        self.look_at(node)

    def look_at(self, node):
        self.mixed |= any(isinstance(part, COMPREHENSION) for part in own_parts(node))

    def join(self, node):
        """Another statement on the same line: after a semicolon, or the body in `if x: y = 1`."""
        self.look_at(node)
        if not self.kind:
            self.sets |= names_set(node)
            return
        self.body_sets |= names_set(node)
        if self.body_col is None:
            self.body_col = node.col_offset


class Scope:
    """A file, a function or a class body."""

    def __init__(self, kind, line, file):
        self.kind, self.line, self.file = kind, line, file


class Woven:
    """The woven copy of all the player's files."""

    def __init__(self, files):
        self.places = []    # `__line__` is given a position in this list
        self.scopes = {}    # (file, name, first line) of a piece of code -> Scope
        self.rounds = {}    # (file, line, column) of what a `for` goes through -> the place of that `for`
        self.codes = {name: compile(ast.fix_missing_locations(Weaver(name, text, self).visit(ast.parse(text, name))),
                                    name, 'exec', dont_inherit=True) for name, text in files.items()}

    def scope(self, code):
        """None for a lambda or a generator expression."""
        return self.scopes.get((code.co_filename, code.co_name, code.co_firstlineno))


class Weaver(ast.NodeTransformer):
    def __init__(self, file, text, woven):
        self.file = file
        self.rows = text.split('\n')
        self.woven = woven
        self.here = None    # the place of the statement being woven

    def hook(self, name, node, *args):
        return ast.copy_location(ast.Call(ast.Name(name, ast.Load()), list(args), []), node)

    def told(self, name, node, *facts):
        if node.lineno != node.end_lineno:
            return node
        row = self.rows[node.lineno - 1]
        spot = node.lineno, column(row, node.col_offset), column(row, node.end_col_offset), *facts
        return self.hook(name, node, node, ast.Constant(spot))

    def after(self, line, node):
        """`__line__(5) or x` is x, a moment later."""
        return ast.copy_location(ast.BoolOp(ast.Or(), [line, node]), node)

    # -- statements ---------------------------------------------------------

    def arrive(self, node):
        """A new place, and the call that tells the line."""
        self.here = Place(node)
        self.woven.places.append(self.here)
        return self.hook(LINE, getattr(node, 'pattern', node), ast.Constant(len(self.woven.places) - 1))

    def block(self, nodes, before=None):
        """`before` is the place whose line has been told already, for a body that stands on it."""
        woven = []
        for node in nodes:
            if does_nothing(node):
                woven.append(node)
                continue
            if before and before.line == first_line(node):
                before.join(node)
                self.here = before
            else:
                line = self.arrive(node)
                before = self.here
                if isinstance(node, ast.While):
                    woven.append(self.visit_If(node, line))    # comes back to its line before each round
                    continue
                woven.append(ast.copy_location(ast.Expr(line), line))
            woven.append(self.visit(node))
        return woven

    def scope(self, kind, name, node, before=None):
        """Weave what a file, function or class does. Its docstring does nothing, and has to stay first."""
        line = getattr(node, 'lineno', 1)
        self.woven.scopes[self.file, name, first_line(node) if name != '<module>' else 1] = Scope(kind, line, self.file)
        first = 0 if ast.get_docstring(node, clean=False) is None else 1
        node.body = node.body[:first] + self.block(node.body[first:], before)
        return node

    def visit_Module(self, node):
        return self.scope('module', '<module>', node)

    def visit_FunctionDef(self, node):
        node.args.defaults = [self.visit(value) for value in node.args.defaults]
        node.args.kw_defaults = [value and self.visit(value) for value in node.args.kw_defaults]
        return self.scope('def', node.name, node)

    visit_AsyncFunctionDef = visit_FunctionDef

    def visit_ClassDef(self, node):
        return self.scope('class', node.name, node, Place(node))    # `class Lamp: pass` is one line, and told outside

    def visit_If(self, node, line=None):
        """An `if`, or a `while` with the hook for its line. The IfExp asks for the truth of the
        test exactly as often as the plain statement does: once."""
        here, test = self.here, self.visit(node.test)
        test = self.after(line, test) if line else test
        answer = ast.copy_location(ast.IfExp(test, ast.Constant(True), ast.Constant(False)), node.test)
        node.test = self.hook(TESTED, node.test, answer, ast.Constant(node.lineno))
        node.body, node.orelse = self.block(node.body, here), self.block(node.orelse)
        return node

    def visit_For(self, node):
        here = self.here
        self.woven.rounds[self.file, node.iter.lineno, node.iter.col_offset] = here
        node.target, node.iter = self.visit(node.target), self.visit(node.iter)
        node.body, node.orelse = self.block(node.body, here), self.block(node.orelse)
        return node

    visit_AsyncFor = visit_For

    def visit_With(self, node):
        here = self.here
        node.items = [self.visit(item) for item in node.items]
        node.body = self.block(node.body, here)
        return node

    visit_AsyncWith = visit_With

    def visit_Try(self, node):
        node.body = self.block(node.body, self.here)
        node.handlers = [self.visit(handler) for handler in node.handlers]
        node.orelse, node.finalbody = self.block(node.orelse), self.block(node.finalbody)
        return node

    visit_TryStar = visit_Try

    def visit_ExceptHandler(self, node):
        line = self.arrive(node)
        node.body = self.block(node.body, self.here)
        if node.type:
            node.type = self.after(line, node.type)
        else:
            node.body.insert(0, ast.copy_location(ast.Expr(line), line))
        return node

    def visit_Match(self, node):
        """A pattern cannot hold a call. So before each `case` comes one that fits anything if `__line__` says yes, which it never does."""
        node.subject = self.visit(node.subject)
        cases = []
        for case in node.cases:
            line = self.arrive(case)
            case.guard, here = case.guard and self.visit(case.guard), self.here
            case.body = self.block(case.body, here)
            anything = ast.copy_location(ast.MatchAs(), case.pattern)
            cases += ast.match_case(anything, line, [ast.copy_location(ast.Pass(), case.pattern)]), case
        node.cases = cases
        return node

    def visit_Expr(self, node):
        """`print(x)` on a line of its own gives its value to no one."""
        call = isinstance(node.value, ast.Call)
        node.value = self.visit_Call(node.value, alone=True) if call else self.visit(node.value)
        return node

    def visit_AugAssign(self, node):
        """`x += 1` reads x as well. To tell that first, the 1 becomes (x, 1)[1]."""
        value, target = self.visit(node.value), node.target
        if isinstance(target, ast.Name):
            read = self.visit(ast.copy_location(ast.Name(target.id, ast.Load()), target))
            value = ast.Subscript(ast.Tuple([read, value], ast.Load()), ast.Constant(1), ast.Load())
            ast.copy_location(value, node.value)
        else:
            node.target = self.visit(target)
        node.value = value
        return node

    def visit_AnnAssign(self, node):
        node.value = node.value and self.visit(node.value)
        return node

    # -- values -------------------------------------------------------------

    def visit_Name(self, node):
        if isinstance(node.ctx, ast.Load) and not node.id.startswith('__'):
            return self.told(READ, node, node.id)
        return node

    def made(self, node):
        """A value made from smaller ones."""
        if all(isinstance(part, WRITTEN_OUT) for part in ast.walk(node)):
            return node
        self.generic_visit(node)
        written_to = not isinstance(getattr(node, 'ctx', None), ast.Load | None)
        return node if written_to else self.told(CALC, node)

    visit_BinOp = visit_BoolOp = visit_Compare = visit_IfExp = visit_UnaryOp = made
    visit_List = visit_Tuple = visit_Set = visit_Dict = visit_Subscript = visit_Attribute = made

    def visit_JoinedStr(self, node):
        blanks = [part for part in node.values if isinstance(part, ast.FormattedValue)]
        for part in blanks:
            part.value = self.visit(part.value)    # but not its format, which has to stay text
        return self.told(CALC, node) if blanks else node

    def visit_ListComp(self, node):
        node.generators[0].iter = self.visit(node.generators[0].iter)
        return self.told(CALC, node)

    visit_SetComp = visit_DictComp = visit_ListComp

    def visit_GeneratorExp(self, node):
        node.generators[0].iter = self.visit(node.generators[0].iter)
        return node    # it makes nothing until someone asks it to

    def visit_Call(self, node, alone=False):
        if isinstance(node.func, ast.Attribute):
            node.func.value = self.visit(node.func.value)
        elif not isinstance(node.func, ast.Name):
            node.func = self.visit(node.func)
        node.args = [self.visit(value) for value in node.args]
        for word in node.keywords:
            word.value = self.visit(word.value)
        return node if alone or getattr(node.func, 'id', None) == 'super' else self.told(CALC, node)

    def leave(self, node):
        return node

    visit_Lambda = visit_TemplateStr = visit_TypeAlias = leave
