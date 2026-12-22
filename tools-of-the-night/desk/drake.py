import json,urllib.request,re,collections
from concurrent.futures import ThreadPoolExecutor
b='https://api.github.com/repos/ericmanley/F24-CS67OOP/git/trees/main?recursive=1'
t=[x['path'] for x in json.load(__import__('io').BytesIO(__import__('subprocess').run(['curl','-s',b],capture_output=True).stdout))['tree'] if x['path'].endswith(('.java','.md'))]
seen={};
def g(p):
    try:return p,__import__('subprocess').run(['curl','-s','https://raw.githubusercontent.com/ericmanley/F24-CS67OOP/main/'+urllib.request.quote(p)],capture_output=True).stdout.decode('utf8','replace')
    except Exception as e:return p,''
with ThreadPoolExecutor(12) as ex: fs=dict(ex.map(g,t))
json.dump(fs,open('drake.json','w'))
imp=collections.Counter();calls=collections.Counter();kw=collections.Counter();ann=collections.Counter();lines={}
u={}
for p,s in fs.items():
    if s in u: continue
    u[s]=p; lines[p]=s.count('\n')+1
    for i in re.findall(r'^import\s+(?:static\s+)?([\w.*]+)',s,re.M): imp[i]+=1
    for c in set(re.findall(r'\.(\w+)\(',s)): calls[c]+=1
    for k in ['abstract','break','continue','? ','->','instanceof','interface','implements','static final','protected','default','switch','enum','record','var ','synchronized','Thread','stream(','Optional','assert','super(','super.','this(','transient','throws','finally','StringBuilder','charAt','Integer.parseInt','Math.','Random','args','@FXML','Iterator','equals(','hashCode','clone','final ','long ','System.in','nanoTime','compareTo','Comparator','HashMap','HashSet','LinkedList','PriorityQueue','new Object','extends','<T']:
        if k in s: kw[k]+=1
    for a in set(re.findall(r'@\w+',s)): ann[a]+=1
print(imp.most_common());print(calls.most_common());print(kw.most_common());print(ann.most_common())
print(len(u),sorted(lines.items(),key=lambda x:-x[1])[:14])
