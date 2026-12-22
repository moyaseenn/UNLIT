import faulthandler; faulthandler.dump_traceback_later(12, exit=True)
import ctypes, os, subprocess, time, sys
lib = ctypes.CDLL('/usr/lib/libproc.dylib')
pids = [int(p) for p in subprocess.run(['pgrep', '-U', str(os.getuid()), '.'], capture_output=True, text=True).stdout.split()]
buf = ctypes.create_string_buffer(1024)
kids = {}
for pid in pids:
    k = os.fork()
    if not k:
        for f in (0,1,2): os.close(f)
        lib.proc_pidinfo(pid, 2, ctypes.c_uint64(0), buf, 1024)
        os._exit(0)
    kids[k] = pid
end = time.time() + 6
while kids and time.time() < end:
    k, _ = os.waitpid(-1, os.WNOHANG)
    if k: kids.pop(k, None)
    else: time.sleep(0.02)
print(len(pids), 'asked, still stuck on:', sorted(kids.values()), flush=True)
name = ctypes.create_string_buffer(256)
for pid in sorted(kids.values()):
    lib.proc_name(pid, name, 256); print(pid, name.value.decode(), flush=True)
os._exit(0)
