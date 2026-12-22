import sys,io,urllib.request,re,html
from pypdf import PdfReader
u=sys.argv[1]; out=sys.argv[2]
r=urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (research reader)'})
import subprocess; b=subprocess.run(["curl","-sL","--max-time","60","-A","Mozilla/5.0 (Macintosh)",u],capture_output=True).stdout

if b[:4]==b'%PDF':
    t='\n'.join(f'=== p{i+1}\n'+(p.extract_text() or '') for i,p in enumerate(PdfReader(io.BytesIO(b)).pages))
else:
    t=b.decode('utf8','ignore'); t=re.sub(r'(?s)<(script|style).*?</\1>','',t); t=html.unescape(re.sub(r'<[^>]+>',' ',t)); t=re.sub(r'[ \t]+',' ',t); t=re.sub(r'\n\s*\n+','\n',t)
open(out,'w').write(t); print(u,len(t))
