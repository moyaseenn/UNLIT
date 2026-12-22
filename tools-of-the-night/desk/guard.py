# Runs one command in its own process group and ends the whole group after N seconds. guard.py <seconds> <cmd...>
import os, signal, subprocess, sys, time
t=time.time(); p=subprocess.Popen(sys.argv[2:], start_new_session=True)
try: code=p.wait(float(sys.argv[1]))
except subprocess.TimeoutExpired:
    os.killpg(p.pid, signal.SIGTERM); time.sleep(2)
    try: os.killpg(p.pid, signal.SIGKILL)
    except ProcessLookupError: pass
    code='stopped by the guard'
print('exit', code, 'after', round(time.time()-t,1), 's')
