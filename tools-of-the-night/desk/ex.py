import sys,pypdf,re
for f in sys.argv[1:]:
    try: r=pypdf.PdfReader(f)
    except Exception as e: print(f,e); continue
    out=[]; prev=None
    for i,p in enumerate(r.pages):
        t=re.sub(r'\s+',' ',p.extract_text() or '')
        if t[:60]!=(prev or '')[:60]: out.append(f'[{i+1}] {t}')
        prev=t
    open(f.replace('.pdf','.txt'),'w').write('\n'.join(out))
    print(f,len(r.pages),sum(map(len,out)))
