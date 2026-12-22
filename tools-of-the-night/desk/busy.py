import ctypes, struct, subprocess, sys, os, time
lib = ctypes.CDLL('/usr/lib/libproc.dylib'); c = ctypes.CDLL(None)
class TB(ctypes.Structure): _fields_ = [('n', ctypes.c_uint32), ('d', ctypes.c_uint32)]
tb = TB(); c.mach_timebase_info(ctypes.byref(tb)); k = tb.n / tb.d / 1e9
def look():
    r = {}
    for l in subprocess.run(['pgrep', '-lf', '.'], capture_output=True, text=True).stdout.splitlines():
        p, _, cmd = l.partition(' ')
        if not p.isdigit(): continue
        b = ctypes.create_string_buffer(512)
        if lib.proc_pid_rusage(int(p), 2, b) == 0:
            v = struct.unpack_from('2Q', b, 16)
            t = ctypes.create_string_buffer(256); n = lib.proc_pidinfo(int(p), 4, ctypes.c_uint64(0), t, 96)
            run = struct.unpack_from('12i', t, 48) if n == 96 else [0] * 12
            r[int(p)] = ((v[0] + v[1]) * k, run[9], run[10], cmd)
    return r
a, t0 = look(), time.time(); time.sleep(6); b, dt = look(), time.time() - t0
rows = sorted(((b[p][0] - a[p][0]) / dt * 100, b[p][1], b[p][2], p, b[p][3]) for p in b if p in a)[::-1]
print(f'{sum(r[0] for r in rows):.0f}% of a core in all, {sum(r[2] for r in rows)} threads want to run')
for u, n, run, p, cmd in rows[:26]:
    for x, y in (('/Users/yaseenmo/Developer/', ''), ('/private/tmp/claude-501/s/257038339302/scratchpad/', 'S/'), ('/Users/yaseenmo/Library/Caches/ms-playwright/', 'PW/')): cmd = cmd.replace(x, y)
    print(f'{u:5.0f}%  {run:3d} of {n:3d} threads  {p}  {cmd[:105]}')
