"""The landing goes first, and everybody else shares fairly.

Every other test browser, type check, build and test run of ours gets the same low priority (nice 15), so nobody starves:
on Dec 22, 9:20 AM, half of them sat at 15 and the new ones at 0, the old ones got no time at all, kept their locks,
and even `ps` hung. While a piece is on its way into the real game (.cache/turn/landing is there) they all go into the
system's background class, and come back out of it right after. Asks the system directly, because `ps` can hang.
"""
import ctypes, os, re, signal, struct, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
OURS = re.compile(r'chrome-headless-shell|ms-playwright|unlit-try|/unlit/|tools/watch|\.cache/[\w/]+\.mjs|/tsc |vitest|drive\.mjs|reel\.mjs|gaze\.mjs')
FIRST = re.compile(r'tools/land\.mjs|tools/opens\.mjs|tools/release\.mjs|--port 4176')
c = ctypes.CDLL(None, use_errno=True)

def ask(*what):
    mib, size = (ctypes.c_int * len(what))(*what), ctypes.c_size_t(0)
    if c.sysctl(mib, len(what), None, ctypes.byref(size), None, 0): return b''
    size.value += 1 << 16
    room = ctypes.create_string_buffer(size.value)
    return b'' if c.sysctl(mib, len(what), room, ctypes.byref(size), None, 0) else room.raw[:size.value]

def everybody():
    raw, all = ask(1, 14, 0, 0), {}
    for i in range(0, len(raw) - 647, 648):
        all[struct.unpack_from('i', raw, i + 40)[0]] = (struct.unpack_from('i', raw, i + 560)[0], struct.unpack_from('b', raw, i + 242)[0])
    return all

words = {}
def line(pid):
    if pid not in words:
        raw = ask(1, 49, pid)
        n = struct.unpack_from('i', raw)[0] if len(raw) > 4 else 0
        words[pid] = ' '.join(p.decode('utf8', 'replace') for p in raw[4:].replace(b'\0\0', b'\0').split(b'\0')[:n + 2])[:4000]
    return words[pid]

back = set()
def safely(what, pid, *more):
    """In a small helper of its own: a program that holds its lock can't hang us."""
    kid = os.fork()
    if not kid:
        for f in (0, 1, 2): os.close(f)
        c.setpriority(what, pid, *more)
        os._exit(0)
    kids[kid] = (pid, what, *more)
kids = {}
def reap():
    while kids:
        try: kid, _ = os.waitpid(-1, os.WNOHANG)
        except ChildProcessError: kids.clear(); return
        if not kid: return
        kids.pop(kid, None)
def background(pid, on): safely(4, pid, 0x1000 if on else 0)

def once(show=False):
    reap()
    all = everybody()
    if show: print(len(all), 'programs', flush=True)
    for gone in set(words) - set(all): words.pop(gone)
    def first(pid, deep=0):
        """Belongs to the landing, or to the game's own server: itself or somebody above it."""
        return pid in all and pid > 1 and deep < 12 and (bool(FIRST.search(line(pid))) or first(all[pid][0], deep + 1))
    ours = [p for p in all if p > 1 and p != os.getpid() and OURS.search(line(p)) and not re.search(r'polite|Claude|shell-snapshots', line(p)) and not first(p)]
    landing = os.path.exists(HERE + '/turn/landing')
    for p in ours:
        if all[p][1] < 15:
            safely(0, p, 15)
        if landing and p not in back: background(p, True); back.add(p)
    if not landing:
        for p in back: background(p, False)
        back.clear()
    if show: print(len(all), 'programs,', len(ours), 'of ours,', sum(all[p][1] < 15 for p in ours), 'moved to 15', flush=True)

def bye(*_):
    for p in back: background(p, False)
    sys.exit()
signal.signal(signal.SIGTERM, bye)
once(True)
last = ''
while True:
    time.sleep(4)
    try:
        once(); reap()
        now = 'hangs on ' + ' '.join(f'{pid} {line(pid)[:90]!r}' for pid, *_ in kids.values()) if kids else ''
        if now != last: print(time.strftime('%H:%M:%S'), now or 'nothing hangs', flush=True); last = now
    except Exception as e: print(e, flush=True)
