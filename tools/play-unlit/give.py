# The small helper behind "Play UNLIT" on Mo's desktop. It does two things.
# It hands the final UNLIT file to the other laptop in the same Wi-Fi, only the four things below, for as long as the Mac is on. Until December 25 it stopped by itself after 3 hours, and then Mo's sister couldn't get in (stays.py next to this one looks at that).
# And it keeps a second copy of everybody's lights in real files, in the folder "saves" next to this one, so a browser that forgets everything gets them back (src/play/outside.ts).
# It lies in ~/Library/Application Support/Play UNLIT. The one in tools/play-unlit is where it's changed, and then it's copied over there.
import base64, http.server, json, os, re, shutil, ssl, sys, threading, time, urllib.parse
P = os.path.expanduser('~/Developer/unlit/')
PAGE = '''<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>UNLIT</title>
<style>*{box-sizing:border-box}body{margin:0;background:#11142e;color:#f6ead0;font:500 22px/1.45 "Segoe UI",system-ui,sans-serif;text-align:center}
.hero{display:block;position:relative;overflow:hidden;height:min(58vh,31.8vw)}.hero:after{content:"";position:absolute;left:0;right:0;bottom:-2px;height:20%;background:linear-gradient(#11142e00,#11142e 80%)}img{position:absolute;left:0;bottom:-13.63vw;width:100%;height:auto}
.b{display:inline-block;margin:26px 0 14px;padding:16px 44px 19px;border-radius:14px;background:#f3c25b;color:#2a1a0c;font-weight:800;font-size:30px;text-decoration:none}
.b:hover{background:#ffd883}.b:focus-visible{outline:4px solid #fff}p{margin:6px auto;max-width:720px;padding:0 20px}a{color:#f3c25b}small{font-size:18px;color:#cfc9de}</style>
<a class="hero" href="/UNLIT.html" download><img src="/title.webp" alt="UNLIT, a small harbor town at night"></a>
<a class="b" href="/UNLIT.html" download>Download UNLIT</a>
<p>When it's downloaded, click on it. Nothing gets installed.</p>
<p><small>Does it warn you? Click the three dots next to it, then Keep.</small></p>
<p><small><a href="/how">How we play</a></small></p></html>'''.encode()
FILES = {'/UNLIT.html': (P + 'play/UNLIT.html', 'application/octet-stream', 'attachment; filename="UNLIT.html"'),
         '/play': (P + 'play/UNLIT.html', 'text/html; charset=utf-8', None),
         '/how': (P + 'play/How we play.html', 'text/html; charset=utf-8', None), '/title.webp': (P + 'docs/github/title.webp', 'image/webp', None)}
HOME = os.path.dirname(os.path.abspath(__file__))
MOST = 4_000_000   # letters in one town. Five houses are 1500
def drawer(who):
    """this Mac has a drawer of its own, and the others in the Wi-Fi share one"""
    return os.path.join(HOME, 'saves', 'here' if who == '127.0.0.1' else 'wifi')
def keep(who, player, town):
    """one file for each player, and the one from before stays once for every day, so one bad evening can never take the good ones along"""
    if not re.fullmatch(r'[A-Za-z0-9_-]{1,64}', player) or town[:2] != b'\x1f\x8b': return False
    d = drawer(who); older = os.path.join(d, 'older'); os.makedirs(older, exist_ok=True)
    f = os.path.join(d, player + '.unlit'); day = os.path.join(older, f'{player} {time.strftime("%Y-%m-%d")}.unlit')
    if os.path.exists(f) and not os.path.exists(day): shutil.copy2(f, day)
    if not os.path.exists(f) and len(os.listdir(d)) > 40: return False
    with open(f + '.new', 'wb') as out: out.write(town); out.flush(); os.fsync(out.fileno())
    os.replace(f + '.new', f)   # all of it or nothing, also when the battery is empty in this moment
    return True
def kept(who):
    """every town of that drawer, the one that was played last first"""
    d = drawer(who); fs = [os.path.join(d, n) for n in os.listdir(d) if n.endswith('.unlit')] if os.path.isdir(d) else []
    return [base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(fs, key=os.path.getmtime, reverse=True)[:8]]
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self, body=True):
        path = self.path.split('?')[0]
        if path == '/kept': return self.say(json.dumps(kept(self.client_address[0])).encode(), 'application/json')
        if self.server.own: return self.send_error(404)   # the door to this Mac only knows about lights
        if path == '/play' and not self.server.safe:
            self.send_response(302); self.send_header('Location', 'https://192.168.1.184:8443' + self.path); self.send_header('Content-Length', '0'); self.send_header('Cache-Control', 'no-store'); self.end_headers(); return
        if path == '/': data, kind, how = PAGE, 'text/html; charset=utf-8', None
        elif path in FILES: f, kind, how = FILES[path]; data = open(f, 'rb').read()
        else: self.send_error(404); return
        self.send_response(200); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(data)))
        self.send_header('Cache-Control', 'no-store')
        if how: self.send_header('Content-Disposition', how)
        self.end_headers()
        if body:
            try: self.wfile.write(data)
            except OSError: return
            print(time.strftime('%-I:%M:%S %p'), self.client_address[0], 'got', path, len(data), flush=True)
    def do_HEAD(self): self.do_GET(False)
    def do_POST(self):
        path, _, more = self.path.partition('?'); n = int(self.headers.get('Content-Length') or 0)
        if path != '/keep' or not 0 < n < MOST: return self.send_error(404)
        if self.server.own and self.headers.get('Origin') not in ('null', None): return self.send_error(403)   # a website that knocks here
        ok = keep(self.client_address[0], urllib.parse.parse_qs(more).get('who', [''])[0], self.rfile.read(n))
        self.say(b'kept' if ok else b'no', 'text/plain', 200 if ok else 400)
    def do_OPTIONS(self): self.say(b'', 'text/plain', 204)
    def say(self, data, kind, code=200):
        self.send_response(code); self.send_header('Content-Type', kind); self.send_header('Content-Length', str(len(data))); self.send_header('Cache-Control', 'no-store')
        if self.server.own: self.send_header('Access-Control-Allow-Origin', 'null'); self.send_header('Access-Control-Allow-Headers', '*')   # 'null' is what a page from the disk calls itself, so no website gets in here
        self.end_headers(); self.wfile.write(data)
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer):
    def handle_error(self, *a): pass
# Play together needs a safe page (https), so the page for the iPad runs on 8443 with our own certificate, and the old address sends her there.
def serve(port, safe):
    for _ in range(20):   # right after a restart the Wi-Fi needs a moment, and away from home this address doesn't exist, so then nothing gets given out
        try: s = S(('192.168.1.184', port), H); break
        except OSError: time.sleep(3)
    else: return
    s.safe = safe; s.own = False
    if safe:
        c = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); c.load_cert_chain(HOME + '/cert.pem', HOME + '/key.pem')
        s.socket = c.wrap_socket(s.socket, server_side=True, do_handshake_on_connect=False)
    s.serve_forever()
def lights(port=8481):
    """the door to this Mac alone. When there's one already, that one does it"""
    try: s = S(('127.0.0.1', port), H)
    except OSError: return
    s.safe = False; s.own = True; s.serve_forever()
if len(sys.argv) > 1: lights(int(sys.argv[1])); sys.exit()   # give.py 4195: only the lights, on another door, for trying it out (tools/watch/forgets.mjs)
threading.Thread(target=lights).start()
threading.Thread(target=serve, args=(8443, True)).start()
serve(8080, False)
