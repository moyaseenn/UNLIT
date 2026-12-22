import json,sys,urllib.request,urllib.parse,time
UA={'User-Agent':'Mozilla/5.0 (research script)'}
for t in sys.argv[1:]:
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',titles='File:'+t,prop='videoinfo',viprop='url|size|derivatives|extmetadata',format='json'))
    for k in range(4):
        try:
            d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=20)); break
        except Exception as e: print('retry',e); time.sleep(2)
    for p in d['query']['pages'].values():
        v=p.get('videoinfo',[{}])[0]; m=v.get('extmetadata',{})
        print(t,'|',v.get('width'),v.get('height'),round(v.get('duration',0),1),'s',v.get('size'),'|',m.get('LicenseShortName',{}).get('value'))
        for x in v.get('derivatives',[]): print('    ',x.get('transcodekey') or 'original',x.get('width'),x.get('height'),x['src'])
