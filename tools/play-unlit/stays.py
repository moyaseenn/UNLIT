# Does the helper go on giving the game out? On December 25 Mo's sister couldn't get in, because it had stopped by itself after 3 hours.
# Runs give.py from this folder on this Mac alone (doors 4179 and 4180, a folder of its own that's thrown away), with a clock where an hour is one second, and knocks after "3 hours".
#   python3 tools/play-unlit/stays.py            says ok, or what's shut, and then ends with 1
import http.client, os, shutil, ssl, subprocess, sys, tempfile, time
here = os.path.dirname(os.path.abspath(__file__)); real = os.path.expanduser('~/Library/Application Support/Play UNLIT')
home = tempfile.mkdtemp(prefix='unlit-stays-')
text = open(os.path.join(here, 'give.py')).read()
for a, b in (('192.168.1.184', '127.0.0.1'), ('8443', '4179'), ('8080', '4180'), ('8481', '4181')): text = text.replace(a, b)
fast = 'import threading as _t\n_slow = _t.Timer\n_t.Timer = lambda s, f, *a, **k: _slow(s / 3600, f, *a, **k)\n'
open(os.path.join(home, 'give.py'), 'w').write(fast + text)
for n in ('cert.pem', 'key.pem'): shutil.copy(os.path.join(real, n), home)
def knock(port, path):
    try:
        c = http.client.HTTPSConnection('127.0.0.1', port, timeout=3, context=ssl._create_unverified_context()) if port == 4179 else http.client.HTTPConnection('127.0.0.1', port, timeout=3)
        c.request('GET', path); r = c.getresponse(); r.read(); return r.status
    except OSError as e: return type(e).__name__
p = subprocess.Popen([sys.executable, '-I', os.path.join(home, 'give.py')])
try:
    time.sleep(1.5); early = [knock(4179, '/play'), knock(4180, '/')]
    time.sleep(6); late = [knock(4179, '/play'), knock(4180, '/')]
finally: p.kill(); p.wait(); shutil.rmtree(home)
print('right away', early, ' after "7 hours"', late)
ok = early == late == [200, 200]; print('ok' if ok else 'SHUT'); sys.exit(0 if ok else 1)
