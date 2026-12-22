# one time: turns the colours of my recipes, which were read by eye off the lit picture, into colours without light.
# For each file a few pairs "seen in the light -> plain paint" (both measured by eye and ruler); every other colour moves the way its neighbours move.
# The paint numbers below were read in the screen's wide colours, so they go through p3() once.
import re, sys, numpy as np, cv2
H = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)], float)
M = np.array([[1.2249401, -.2249402, 0], [-.0420569, 1.0420571, 0], [-.0196376, -.0786361, 1.0982735]])
def p3(h): v = H(h) / 255; l = np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4); s = np.clip(M @ l, 0, 1); o = np.where(s <= .0031308, s * 12.92, 1.055 * s ** (1 / 2.4) - .055); return '#%02x%02x%02x' % tuple(int(round(x * 255)) for x in o)
def lab(h): return cv2.cvtColor((H(h) / 255).astype(np.float32).reshape(1, 1, 3), cv2.COLOR_RGB2LAB)[0, 0].astype(float)
def hexx(l): r = cv2.cvtColor(l.astype(np.float32).reshape(1, 1, 3), cv2.COLOR_LAB2RGB)[0, 0]; return '#%02x%02x%02x' % tuple(int(round(max(0, min(1, v)) * 255)) for v in r)
PAIRS = {
'green': '''0cc3ab 53b6b8|13bcaa 54b6b9|0fbfa8 54b7b9|08d0b6 58bfc2|2adcc6 64c8ce|38dcc8 66cad0|5deedd 72d4da|62f7e8 7adbe2|9af9ee 93e2e4|9dfbf4 8fdfe2|22f0e6 68cede|2af2f0 6ed2e4|0cb19b 4dabad|0a9d8a 469e9e|0e9486 439394|12806f 387d7c|0f7564 356f6c|0e5e54 2c5452|0a5f54 2b5250|2a5f58 34504d|c9d2e6 93dadb|c5caf2 93dadb|94a99a 5aa7a6|4fbfaa 59b4b4|66e6c8 6cced2|0f8f7a 529b98|13a08a 55a9a7|127a63 4c908d|138a76 519a97
|ff6e12 c4562c|ff8c12 c87038|ff6a10 c4562c|ff6512 c0522a|a4522c b98c58|b45e34 c49a66|8f4424 a8763f|7c3a20 a0703c|99492a b0814c|54483c 3a3a34|4b3a2e 332a22|3f5f5c 4a7b79|141210 060505|13110f 060504|120f0d 050404|0d0a08 040202|0d0b0a 040303|130d0b 0a0504|0d100c 050807|0c1512 071211|1a2320 122423''',
'red': '''ff3c38 eb3e38|fb3034 e5403a|ff2e30 e73e38|ff2226 e23934|ff1a1e df3630|d8181c cd3934|c4181c c2342d|b81518 b2302a|a81418 a32a23|8c1a16 862219|8e2024 8a2822|7a2a28 6d211c|5c2422 4d1712|3a1c1a 2c0906|3a2420 2a0a08|ff5a58 e4504a|ff726a df5a54|ff8a84 dc6663|ffa89c da746c|ffb4b8 da7f7a|ffd9e4 db9089|fff4f6 dfa49a|ffc9e0 d8888a|f4b6c4 cf7c7e|e8a090 c8705f|e08a78 c0634f
|ff8410 c66239|ff7a14 c25a30|ff9a12 ca7040|ff8c12 c66239|f2560e bd5029|f0680e be5429|e05c0e b44d28|c8500c a0532e|d06a1e a8582f|dd701a b05c30|e04a12 b8452a|d02a12 b03c26|b9b4e2 a06a6c|7f8ab0 7c4a4c|a8726a 8a4f45|6b5550 4a2f2a|51403c 33201b|4b4541 2e1a16|3d4a4c 2a1c1a|241d1c 120404|1d3a34 1a100d|17342b 170d0b|20262a 100606|12100e 040102|1c1a18 0c0403|e2544e c94640|c84a40 ab3f36''',
'stone': '''fbca7d cdab79|fdd687 d3b487|fee497 dcc096|feeaae dfc59c|fee8a0 dec49a|fdb76a cb9f6e|fcbb76 cca272|fa9b50 bb8957|f6913f b27e4c|ec823c a87346|e97e38 a56f42|de7430 99653b|fcbc73 c89465|fdc176 ca9868|fcc27a cb9a6a|fbc276 cfab7b|fdd084 d4b58a|fdd28a d4b58a|f3ab60 c49a66|f5af64 c69c68|f2a35c bf935c|f2a75e bf935f|c08c4c b08a5c|a49258 a48c62|8f6a38 86683f
|fcb165 c49a64|f8a75c ba8f59|fdc078 c9a26c|fcb86c c79e68|fdd68e cfaa78|fdd488 ceaa78|f9ab5e b98e58|fba554 b88c56|f7ac60 bb9059|e6923e a87c48|df964e a27a4a|c07e3e 9a744a|bf7636 947046|b06c2a 886545|b0642a 84603f|d2a040 b0925a|94803c 7c6a48|8a4a22 6a4428|6e3418 513a24|5a2c16 452a18|7a4526 5c3c22|4c4a44 43382c|c4c6ee b9a68a
|94786a 675e5b|8c7466 625955|8c7462 635a55|a48f7a 756b66|a48f78 746a65|a38b7a 746a66|aa9c86 7a716c|b39882 7d736e|bba592 867c78|cbb8a6 938985|806454 595250|7c6456 58514e|7e6556 5a5350|665a4c 4d4845|6a5f50 504a46|5f584a 4a4641|5a4a3a 413d39|5a4838 3f3a36|5a4436 3e3834|443a30 2e2a27|3d2f20 2b2521|3a2a20 231d1a|3a241a 1c1513|33211a 191210|2a221c 14100e|1d140e 0a0605|14110f 060403|8f87a0 777071|9c9cc4 857d80|a9a4bc 8a8282|b4b0c8 938a8a|7c7480 645c5b|5f7a6e 566456|5f8070 58685a|59685e 4f5a4c|58695e 4f5a4c
|46570c 3b4a1e|4c6010 3f4f20|5a6a14 4a5a28|56641a 475726|5c7418 4d5f28|3a4614 303c1a|6a7436 566040|6a7030 545d3a|66703c 545e3e|747844 5e6546|5c5c30 4a4e30|5e5c1c 474b22|2c2c16 23291a|3a3828 2e3022
|b0aa98 7c7d7e|bfb9a8 8a8b8c|a8a290 767778|9b9584 6e6f70|94907a 696b6b|8c8676 636565|8a806c 5f6060|77684c 4f4f4c|8d8ca0 72757c|85868a 696c70|2c2c18 1c1e18''',
'metal': '''997b6b 6f6668|976f5e 6c6062|937a6c 6c6365|8a7a6c 675f60|7d6a65 675e5c|857571 6a6263|7f6f6c 675f60|766460 5f5757|6d5c5a 584f4d|5a4640 453f3f|4a4040 3c3638|3a3436 312e2e|2e211d 1c1516|25211c 100c0c|16130f 060404
|a78976 8a7d7b|a38f88 8f8484|ab9b8e 978b8b|b9a49e a09595|cbb4a6 aa9e9e|d6c2b2 b3a7a7|e6cab9 b8acac|f2cdb9 bdb0b0|ffe4d6 c8bcbc|fff8f0 d4caca|ffffff dcd4d4|ccc2dc a8a0a6|b5b4cc 989298|857c8a 6f696d
|bd681f 804d18|c66a18 865018|c27830 8c5a28|d0771f 90581e|b5682a 845230|b86a30 86532f|a8641f 7a4a18|c4733a 8a5a38|bb673c 855238|bf622c 82481f|96521f 6c4016|8a4d18 643a14|7c3a10 582e0e|74290f 4a200c|c47a42 8e6242|c88967 8f6a56|b2734c 835e45|b9713e 825637|ffa04c b0713c|f5953f a86a34|ffc27c b98a5c|ffd08c bd9468
|ab3c2c 7e4a3c|c04030 88503f|a02a24 6c3a30|96241f 60322a|80241f 552c25|8a2a24 5a2f28|a8968c 8a7f80|a08372 7a6e6c|a27462 78635c|8a5c4c 6a4f46|6a3a1c 4c2c18|5a3c33 443230|3a2616 281a10''',
'wood': '''a8542a 7c4a2e|9a5234 724228|8a452c 6a3b22|98492a 704026|b0643a 82502f|c0744a 8e5a38|d98044 a4643c|ff9040 b46a3c|e09a68 a8704c|7c4022 5c3018|6a3520 4e311e|6a2c14 48210f|5a2c18 402413|4a2814 361c0e|4a200f 32180b|3a2014 28150b|2c1810 1c0e07|1c120c 0c0603|0d0906 050302
|94663e 6c4d2e|8d6446 664a30|7a5230 5c3f24|a07348 75543a|83502c 5d3a20|6e4a2e 50351f|a68a92 7a624e|b9a0ab 856c56|c9b2bc 8e7660|8b7076 675040|8f8088 6c5644|7a6268 5c483a|6e6a74 5a4a3c|8d8796 6c5a4a|9c93ae 745f4c|a59cae 7a6450|7f7884 624f40
|8f9a68 6d765e|7c8458 62694f|9a9c6a 72755a|8f8c5c 6b6b4e|7f7e52 605f44|7a9a74 667963|6fa07e 637a68|8fc0a0 74897a|aab890 7f8a72|6b6a42 535138|5f5c38 4a4630|c07430 9b5c3a|b4611c 8f522c|cd7238 a4623c|a5682f 855432|b9622f 93562f
|b4a070 686656|bfa67e 6f6c5b|a89868 625f50|a08c5c 5c594b|93845a 545144|8a7a50 4e4b3f|7a6a44 444136|6a5a3a 3a372e|5c4a2e 33302a|5a4830 32302a|3e3019 211f1a|4a3a26 292621|3a3024 1f1d1a
|743b1b 5f2c12|8f4212 733c18|a34f14 7d441a|7a2e10 5a2810|5c1a18 3a100c|7a3c1c 5c2a10|a05a5a 74443a'''}
def table(n): return [(lab('#' + a), lab(p3('#' + b))) for a, b in (p.split() for p in PAIRS[n].replace('\n', '|').split('|') if p.strip())]
def conv(h, T):
    c = lab(h); d = np.array([np.linalg.norm((c - a) * [1, 1.1, 1.1]) for a, _ in T]); i = d.argmin()
    if d[i] < 1: return hexx(T[i][1])
    w = 1 / (d + 1.5) ** 3; k = np.argsort(-w)[:6]; w = w[k] / w[k].sum(); s = sum(w[j] * (T[q][1] - T[q][0]) for j, q in enumerate(k)); r = c + s
    lo = min(T[q][1][0] for q in k) - 6; hi = max(T[q][1][0] for q in k) + 6; r[0] = min(max(r[0], lo), hi); return hexx(r)
if __name__ == '__main__':
    src = '/Users/yaseenmo/Developer/unlit-try/art-a/house/src/'
    if sys.argv[1] == 'p3': # every colour of the text on the way through
        t = sys.stdin.read(); print(re.sub(r"#[0-9a-f]{6}", lambda m: p3(m.group(0)), t), end=''); sys.exit()
    for f in sys.argv[1:]:
        t = open(src + f + '.ts').read(); T = table(f); s = re.sub(r"'(#[0-9a-f]{6})'", lambda m: "'" + conv(m.group(1), T) + "'", t); open(src + f + '.ts', 'w').write(s); print(f, len(re.findall(r"'#[0-9a-f]{6}'", t)), 'colours')
