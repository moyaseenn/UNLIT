# part.py file word [word..] : stages only those changes of a file that contain one of the words
import subprocess,sys
f,words=sys.argv[1],sys.argv[2:]; s=subprocess.run(['git','diff','-U0','--',f],capture_output=True,text=True).stdout
i=s.index('\n@@')+1; head,rest=s[:i],s[i:]; h=['@@'+q for q in rest.split('\n@@')]; h[0]=h[0][2:]; h=[q.rstrip('\n')+'\n' for q in h]
a=[q for q in h if any(w in q for w in words)]; r=subprocess.run(['git','apply','--cached','--unidiff-zero','-'],input=head+''.join(a),text=True,capture_output=True); print(f,len(a),'of',len(h),r.stderr[:300])
