import subprocess,sys,time
D='/private/tmp/claude-501/s/257038339302/scratchpad/drive5/'
for who,js in (('A','[Math.round(performance.now()), document.visibilityState, location.href.slice(-40)].join(" ")'),('B','[Math.round(performance.now()), document.visibilityState, location.href.slice(-40)].join(" ")')):
    t=time.time()
    try:
        r=subprocess.run([D+'g'],input=f'{who} eval {js}\n',text=True,capture_output=True,timeout=45)
        print(who,round(time.time()-t,1),'s',r.stdout[:300],r.stderr[:300])
    except subprocess.TimeoutExpired as e:
        print(who,'no answer in 45 s',(e.stdout or b'')[:200])
