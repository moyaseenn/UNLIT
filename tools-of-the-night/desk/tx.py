"""Read one agent transcript (JSONL) without ever printing it whole.

usage:
  tx.py <key> brief [chars]             first user prompt, shortened
  tx.py <key> tail [n]                  last n entries: texts, commands, files, results (shortened)
  tx.py <key> range <a> <b> [reslen]    entries a..b with longer results
  tx.py <key> grep <regex> [ctx] [max]  lines in texts/commands/results that match, with entry number and time
  tx.py <key> cmds [regex]              every shell command (first 300 letters), with entry number and time
  tx.py <key> texts [a] [b]             every text the assistant wrote
  tx.py <key> files                     every file written or edited, how often, first and last time
  tx.py <key> show <i> [chars]          one entry, whole (cut at chars)
  tx.py <key> prompts                   every user text message (not tool results), shortened
"""
import json, re, sys, os
from datetime import datetime, timezone, timedelta

B = "/Users/yaseenmo/.claude/projects/-Users-yaseenmo-Library-Application-Support-Claude-scratch-workspaces-ffc2bbaa-322d-40f7-a383-9817d1bc5e1b-7d4b52e9-cdb5-434a-8f3c-acb70cc58eeb-scratch-2026-12-21-ba1a7e/e524338e-2d94-45e2-b2a2-1ff89e18f89e/subagents/workflows/"
F = {
    "java": "wf_f70eec20-c57/agent-a69ef0313a42916d6.jsonl",
    "sound": "wf_37d1e47a-112/agent-ab76bb5896bdd5e75.jsonl",
    "explain": "wf_37d1e47a-112/agent-a53494e3457da3a9b.jsonl",
    "puzzles": "wf_37d1e47a-112/agent-ae6002f2d3315e39f.jsonl",
    "comma": "wf_d781fbe3-36e/agent-a2c6a0a785b323ec1.jsonl",
    "memory": "wf_d781fbe3-36e/agent-a382f2d29211bd69f.jsonl",
    "tower": "wf_e0090968-34e/agent-a2875fe07cb9fe86f.jsonl",
    "ferry": "wf_e0090968-34e/agent-addf5575cd5ee8aaf.jsonl",
    "crane": "wf_e0090968-34e/agent-af6bd855f6c2c3978.jsonl",
    "kitchen": "wf_e0090968-34e/agent-ad11b39a914f767f5.jsonl",
}
TZ = timezone(timedelta(hours=-6))


def when(e):
    t = e.get("timestamp")
    if not t:
        return "--:--:--"
    try:
        return datetime.fromisoformat(t.replace("Z", "+00:00")).astimezone(TZ).strftime("%H:%M:%S")
    except Exception:
        return t


def load(key):
    p = B + F[key] if key in F else key
    out = []
    with open(p, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                out.append(json.loads(line))
            except Exception:
                out.append({"type": "BROKEN", "raw": line[:500]})
    return out


def parts(e):
    """(kind, text) pieces of one entry; pictures become a short note."""
    m = e.get("message") or {}
    c = m.get("content")
    role = m.get("role") or e.get("type")
    if isinstance(c, str):
        yield ("text:" + str(role), c)
        return
    if isinstance(c, list):
        for b in c:
            t = b.get("type")
            if t == "text":
                yield ("text:" + str(role), b.get("text", ""))
            elif t == "thinking":
                yield ("thinking", b.get("thinking", ""))
            elif t == "tool_use":
                yield ("use:" + b.get("name", "?"), json.dumps(b.get("input", {}), ensure_ascii=False))
            elif t == "tool_result":
                cc = b.get("content")
                if isinstance(cc, str):
                    yield ("result", cc)
                elif isinstance(cc, list):
                    s = []
                    for x in cc:
                        if x.get("type") == "text":
                            s.append(x.get("text", ""))
                        else:
                            s.append("[" + str(x.get("type")) + "]")
                    yield ("result", "\n".join(s))
                else:
                    yield ("result", str(cc))
            else:
                yield (str(t), "")
        return
    if e.get("type") not in ("user", "assistant"):
        s = json.dumps({k: v for k, v in e.items() if k not in ("uuid", "parentUuid", "sessionId")}, ensure_ascii=False)
        yield ("other:" + str(e.get("type")), s)


def short_use(kind, s, n=300):
    try:
        d = json.loads(s)
    except Exception:
        return s[:n]
    if kind == "use:Bash":
        extra = " [bg]" if d.get("run_in_background") else ""
        return "$" + extra + " " + d.get("command", "")[:n]
    if kind in ("use:Write", "use:Edit", "use:Read", "use:NotebookEdit"):
        x = d.get("file_path", "")
        if kind == "use:Write":
            x += "  (%d letters)" % len(d.get("content", ""))
        if kind == "use:Edit":
            x += "  old %d -> new %d letters" % (len(d.get("old_string", "")), len(d.get("new_string", "")))
        if kind == "use:Read" and (d.get("offset") or d.get("limit")):
            x += "  @%s+%s" % (d.get("offset"), d.get("limit"))
        return x
    return s[:n]


def tailtext(s, lines=40, width=260):
    ls = s.split("\n")
    cut = ls[-lines:]
    return ("" if len(ls) <= lines else "... (%d lines before)\n" % (len(ls) - lines)) + "\n".join(l[:width] for l in cut)


def dump(es, a, b, reslen=14, cmdlen=300, think=600):
    for i in range(max(0, a), min(len(es), b)):
        e = es[i]
        for kind, s in parts(e):
            if kind.startswith("text:"):
                print("\n#%d %s %s\n%s" % (i, when(e), kind, s[:4000]))
            elif kind == "thinking":
                if s.strip():
                    print("\n#%d %s thinking: %s" % (i, when(e), s[:think]))
            elif kind.startswith("use:"):
                print("\n#%d %s %s %s" % (i, when(e), kind, short_use(kind, s, cmdlen)))
            elif kind == "result":
                print("   -> #%d %s" % (i, tailtext(s, reslen)))
            elif kind != "other:api-request":
                print("\n#%d %s %s %s" % (i, when(e), kind, s[:300]))


def main():
    key, what = sys.argv[1], sys.argv[2]
    es = load(key)
    n = len(es)
    arg = sys.argv[3:]
    if what == "brief":
        k = int(arg[0]) if arg else 3000
        for i, e in enumerate(es):
            for kind, s in parts(e):
                if kind == "text:user":
                    print("#%d %s (%d entries, prompt %d letters)\n%s" % (i, when(e), n, len(s), s[:k]))
                    return
    elif what == "prompts":
        for i, e in enumerate(es):
            for kind, s in parts(e):
                if kind == "text:user":
                    print("\n#%d %s (%d letters)\n%s" % (i, when(e), len(s), s[: int(arg[0]) if arg else 1500]))
    elif what == "tail":
        k = int(arg[0]) if arg else 120
        r = int(arg[1]) if len(arg) > 1 else 14
        print("entries", n, "first", when(es[0]), "last", when(es[-1]))
        dump(es, n - k, n, r)
    elif what == "range":
        dump(es, int(arg[0]), int(arg[1]), int(arg[2]) if len(arg) > 2 else 40, int(arg[3]) if len(arg) > 3 else 1200)
    elif what == "grep":
        rx = re.compile(arg[0], re.I)
        width = int(arg[1]) if len(arg) > 1 else 220
        most = int(arg[2]) if len(arg) > 2 else 120
        c = 0
        for i, e in enumerate(es):
            for kind, s in parts(e):
                for l in s.split("\n"):
                    m = rx.search(l)
                    if m:
                        st = max(0, m.start() - width // 2)
                        print("#%d %s %s | %s" % (i, when(e), kind, l[st : st + width]))
                        c += 1
                        if c >= most:
                            print("... stopped at", most)
                            return
    elif what == "cmds":
        rx = re.compile(arg[0], re.I) if arg else None
        w = int(arg[1]) if len(arg) > 1 else 300
        for i, e in enumerate(es):
            for kind, s in parts(e):
                if kind == "use:Bash":
                    x = short_use(kind, s, 100000)
                    if rx is None or rx.search(x):
                        print("#%d %s %s" % (i, when(e), x[:w].replace("\n", " ; ")))
    elif what == "texts":
        a = int(arg[0]) if arg else 0
        b = int(arg[1]) if len(arg) > 1 else n
        for i in range(max(0, a), min(n, b)):
            for kind, s in parts(es[i]):
                if kind == "text:assistant" and s.strip():
                    print("\n#%d %s\n%s" % (i, when(es[i]), s[:6000]))
    elif what == "thinks":
        a = int(arg[0]) if arg else 0
        b = int(arg[1]) if len(arg) > 1 else n
        w = int(arg[2]) if len(arg) > 2 else 3000
        for i in range(max(0, a), min(n, b)):
            for kind, s in parts(es[i]):
                if kind == "thinking" and s.strip():
                    print("\n#%d %s\n%s" % (i, when(es[i]), s[:w]))
    elif what == "files":
        d = {}
        for i, e in enumerate(es):
            for kind, s in parts(e):
                if kind in ("use:Write", "use:Edit"):
                    p = json.loads(s).get("file_path", "")
                    x = d.setdefault(p, [0, 0, when(e), ""])
                    x[0 if kind == "use:Write" else 1] += 1
                    x[3] = when(e)
        for p, x in sorted(d.items(), key=lambda t: t[1][3]):
            print("W%d E%d %s..%s %s" % (x[0], x[1], x[2], x[3], p))
    elif what == "show":
        i = int(arg[0])
        k = int(arg[1]) if len(arg) > 1 else 6000
        for kind, s in parts(es[i]):
            print("#%d %s %s\n%s" % (i, when(es[i]), kind, s[:k]))


main()
