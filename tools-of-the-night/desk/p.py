import sys
sys.path.append("/Users/yaseenmo/Library/Python/3.13/lib/python/site-packages")
import pypdf
for f in sys.argv[1:]:
    r=pypdf.PdfReader(f); print("\n#####",f.split("/")[-1],len(r.pages))
    for p in r.pages: print(p.extract_text())
