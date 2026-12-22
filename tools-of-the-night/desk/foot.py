import ctypes, struct, subprocess, sys, os
lib = ctypes.CDLL('/usr/lib/libproc.dylib'); rows = []
for l in subprocess.run(['pgrep', '-lf', '-U', str(os.getuid()), '.'], capture_output=True, text=True).stdout.splitlines():
    p, _, cmd = l.partition(' ')
    if not p.isdigit(): continue
    b = ctypes.create_string_buffer(512)
    if lib.proc_pid_rusage(int(p), 2, b) == 0:
        # uuid 16, user, system, pkg_idle, interrupt, pageins, wired, resident, phys_footprint
        v = struct.unpack_from('8Q', b, 16); rows.append((v[7] / 1048576, v[6] / 1048576, int(p), cmd))
rows.sort(reverse=True)
print(f'{sum(r[0] for r in rows):.0f} MB in {len(rows)} programs')
for f, r, p, cmd in rows[:int(sys.argv[1]) if len(sys.argv) > 1 else 24]:
    for a, b in (('/Users/yaseenmo/Developer/', ''), ('/private/tmp/claude-501/s/257038339302/scratchpad/', 'S/'), ('/Users/yaseenmo/Library/Caches/ms-playwright/', 'PW/')): cmd = cmd.replace(a, b)
    print(f'{f:6.0f} MB, {r:5.0f} in memory  {p}  {cmd[:120]}')
