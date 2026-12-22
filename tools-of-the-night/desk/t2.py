import sys,re,html
s=sys.stdin.read()
for m in re.findall(r'(?is)<h[1-3][^>]*>(.*?)</h[1-3]>',s):
    print('-',html.unescape(re.sub(r'<[^>]+>','',m)).strip())
