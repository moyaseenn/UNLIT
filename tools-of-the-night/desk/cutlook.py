import json,sys,urllib.request,urllib.parse,os
UA={'User-Agent':'research-notes/1.0'}
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=25).read()
out=sys.argv[1]
def commons(q,n=3):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrnamespace':6,'gsrlimit':n,'gsrsearch':q,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':640})
    try: d=json.loads(get(u))
    except Exception as e: print(q,'ERR',e); return
    for p in (d.get('query',{}).get('pages',{}) or {}).values():
        ii=p['imageinfo'][0]; lic=ii.get('extmetadata',{}).get('LicenseShortName',{}).get('value','?')
        print('C|',p['title'],'|',lic)
        try: open(os.path.join(out,'c%d.jpg'%p['pageid']),'wb').write(get(ii['thumburl']))
        except Exception as e: print('  no',e)
for q in ['wooden crate underwater wreck filetype:bitmap','amphora cargo seabed wreck filetype:bitmap','quay wall low tide algae filetype:bitmap','split underwater photo pier filetype:bitmap']: commons(q)
for app,name in [(1868140,'dave'),(1551360,'x'),(304430,'inside'),(1562430,'dredge')][:1]+[(304430,'inside'),(1057090,'ori2')]:
    try:
        d=json.loads(get('https://store.steampowered.com/api/appdetails?appids=%d&filters=screenshots'%app))[str(app)]
        for i,s in enumerate(d['data']['screenshots'][:8]):
            open(os.path.join(out,'g-%s-%d.jpg'%(name,i)),'wb').write(get(s['path_thumbnail']))
        print('G|',name,len(d['data']['screenshots']))
    except Exception as e: print(name,'ERR',e)
