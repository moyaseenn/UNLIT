import subprocess,sys,numpy as np
f,ss,t,crop,slow=sys.argv[1],sys.argv[2],sys.argv[3],sys.argv[4],float(sys.argv[5])
w,h,x,y=[int(v) for v in crop.split(':')]
raw=subprocess.run(['ffmpeg','-v','error','-ss',ss,'-t',t,'-i',f,'-vf',f'crop={crop}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.uint8).reshape(-1,h,w); n=len(a); fps=29.97*slow
H=[];W=[];A=[];TX=[]
for p in a:
    m=p>200
    ys=np.where(m.any(1))[0]
    if len(ys)==0: H.append(0);W.append(0);A.append(0);TX.append(0);continue
    # flame only: rows above the wax
    rows=m[:ys.max()+1]
    ww=rows.sum(1); H.append(ys.max()-ys.min()); W.append(ww[ys.min():ys.min()+int(.7*(ys.max()-ys.min()))+1].max()); A.append(rows.sum()); TX.append(np.where(m[ys.min()])[0].mean())
H=np.array(H,float);A=np.array(A,float);W=np.array(W,float)
print('frames',n,'real fps',round(fps,1),'height min/mean/max',H.min(),round(H.mean(),1),H.max(),'width',W.min(),round(W.mean(),1),W.max(),'area',A.min(),round(A.mean()),A.max())
s=A-A.mean(); F=np.abs(np.fft.rfft(s*np.hanning(n))); fr=np.fft.rfftfreq(n,1/fps); k=F[1:].argsort()[::-1][:5]+1
print('strongest beats (Hz):',[(round(fr[i],2),round(F[i]/F.max(),2)) for i in k])
print('h:',' '.join(str(int(v)) for v in H[:48])); print('w:',' '.join(str(int(v)) for v in W[:48]))
