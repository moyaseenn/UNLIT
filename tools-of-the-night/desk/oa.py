import json,subprocess,sys
for d in sys.argv[1:]:
    r=subprocess.run(['curl','-sS','-m','25','https://api.openalex.org/works/doi:'+d],capture_output=True,text=True).stdout
    try: j=json.loads(r)
    except: print(d,'ERR',r[:100]);continue
    ab=j.get('abstract_inverted_index') or {}
    w=sorted((p,k) for k,v in ab.items() for p in v)
    print('##',d,j.get('title'),j.get('publication_year'),'OA:',(j.get('open_access') or {}).get('oa_url'));print(' '.join(k for _,k in w)[:1900]);print()
