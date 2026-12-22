"""Runs small Python programs for tools/words/check.mts and says what they did.

Reads a JSON list of {id, code, setup?, call?, trace?, names?} on stdin, writes a
JSON object id -> {out, value?, error?, lines?, names?} on stdout. Each program gets a fresh
namespace, an empty folder of its own for its files, and two seconds."""
import contextlib
import io
import json
import os
import signal
import sys
import tempfile
import types

sys.setrecursionlimit(1500)


class Stop(Exception):
    pass


def alarm(*_):
    raise Stop("took too long")


class Paper(io.StringIO):
    """What a program prints. One that goes round and round has filled it long before its two seconds are over."""
    room = 100_000

    def write(self, text):
        self.room -= len(text)
        if self.room < 0:
            raise Stop("printed for ever")
        return super().write(text)


signal.signal(signal.SIGALRM, alarm)


def plain(v):
    if isinstance(v, tuple):
        return {"tuple": [plain(x) for x in v]}
    if isinstance(v, (set, frozenset)):
        return {"set": sorted((plain(x) for x in v), key=repr)}
    if isinstance(v, list):
        return [plain(x) for x in v]
    if isinstance(v, dict):
        return {str(k): plain(x) for k, x in v.items()}
    if v is None or isinstance(v, (bool, int, float, str)):
        return v
    return {"repr": repr(v)}


def handed_in(setup):
    """What somebody types in that night and the file that lies there, in the two forms src/engine/python/world.py reads."""
    head, *rows = setup.split("\n")
    if head != "# Scripted input" and not head.startswith("# Memory file "):
        typed = [json.loads(r.removeprefix("# Typed ")) for r in [head, *rows] if r.startswith("# Typed ")]
        if typed:
            sys.stdin = io.StringIO("".join(t + "\n" for t in typed))
        return setup
    if head != "# Scripted input":
        with open(head.removeprefix("# Memory file "), "w", encoding="utf-8", newline="") as f:
            f.write(json.loads(rows.pop(0)))
    sys.stdin = io.StringIO("".join(json.loads(r) + "\n" for r in rows if r and not r.startswith("#")))
    return ""


def one(job):
    g = {"__name__": "__main__"}
    out = Paper()
    res = {}
    lines = []  # [line, printed before it ran, names before it ran]
    held = {}  # every value each name of the main program had, one after another

    def look():
        for k, v in g.items():
            if k.startswith("__") or isinstance(v, (types.FunctionType, types.ModuleType, type)):
                continue
            now = plain(v)
            seen = held.setdefault(k, [])
            if not seen or json.dumps(seen[-1]) != json.dumps(now):
                seen.append(now)

    def watcher(frame, event, arg):
        if frame.f_code.co_filename != "<you>" or frame.f_code.co_name != "<module>":
            return None
        if event == "line":
            look()
        return watcher

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != "<you>":
            return None
        if event == "line":
            names = {k: repr(v) for k, v in frame.f_locals.items() if not k.startswith("__") and not isinstance(v, (types.FunctionType, types.ModuleType, type))}
            lines.append([frame.f_lineno, len(out.getvalue()), names, frame.f_code.co_name])
            if len(lines) > 4000:
                raise Stop("ran for very long")
        return tracer

    signal.setitimer(signal.ITIMER_REAL, 2)
    try:
        with contextlib.redirect_stdout(out):
            if job.get("setup"):
                exec(compile(handed_in(job["setup"]), "<setup>", "exec"), g)
            res["given"] = {k: repr(v) for k, v in g.items() if not k.startswith("__") and not isinstance(v, (types.FunctionType, types.ModuleType, type))}
            code = compile(job["code"], "<you>", "exec")
            if job.get("trace"):
                sys.settrace(tracer)
            elif job.get("names"):
                look()
                sys.settrace(watcher)
            try:
                exec(code, g)
            finally:
                sys.settrace(None)
            if job.get("names"):
                look()
                res["names"] = held
            if job.get("trace"):
                end = {k: repr(v) for k, v in g.items() if not k.startswith("__") and not isinstance(v, (types.FunctionType, types.ModuleType, type))}
                lines.append([0, len(out.getvalue()), end, "<module>"])
            if job.get("call"):
                before = len(out.getvalue())
                v = eval(compile(job["call"], "<call>", "eval"), g)
                res["value"] = plain(v)
                res["text"] = repr(v)
                res["printed"] = out.getvalue()[before:]
    except BaseException as e:  # noqa: BLE001 - every way to fail is an answer here
        res["error"] = f"{type(e).__name__}: {e}"
    finally:
        signal.setitimer(signal.ITIMER_REAL, 0)
        sys.settrace(None)
        sys.stdin = sys.__stdin__
    res["out"] = out.getvalue()
    if job.get("trace"):
        res["lines"] = lines
    return res


def alone(job):
    """What one program writes to disk must never help the next one."""
    home = os.getcwd()
    with tempfile.TemporaryDirectory(prefix="unlit-words-") as room:
        os.chdir(room)
        try:
            return one(job)
        finally:
            os.chdir(home)


if "--serve" in sys.argv:
    # one program a line, one answer a line, for tests that decide what to run next
    for line in sys.stdin:
        print(json.dumps(alone(json.loads(line))), flush=True)
else:
    jobs = json.load(sys.stdin)
    json.dump({j["id"]: alone(j) for j in jobs}, sys.stdout)
