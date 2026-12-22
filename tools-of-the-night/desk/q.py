import sys,io,zipfile,re,html
sys.path.append('/Users/yaseenmo/Library/Python/3.13/lib/python/site-packages')
d=sys.stdin.buffer.read()
if d[:2]==b'PK':
    z=zipfile.ZipFile(io.BytesIO(d))
    ns=sorted([n for n in z.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml',n)],key=lambda n:int(re.findall(r'\d+',n)[0]))
    for i,n in enumerate(ns): print(f'[{i+1}]',' '.join(html.unescape(x) for x in re.findall(r'<a:t>([^<]*)',z.read(n).decode())))
else:
    from pypdf import PdfReader
    for i,p in enumerate(PdfReader(io.BytesIO(d)).pages): print(f'[{i+1}]',' '.join(p.extract_text().split()))
