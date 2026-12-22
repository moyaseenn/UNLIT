import re,sys,html
t=open(sys.argv[1],errors='ignore').read();t=re.sub(r'(?s)<(script|style).*?</\1>','',t)
if len(sys.argv)>2:
    for h in re.findall(r'(?s)<h[1-4][^>]*>(.*?)</h[1-4]>',t): print(' -',re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',h)))[:110])
else: print(re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',t))))
