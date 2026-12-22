p='/Users/yaseenmo/Developer/unlit-try/art-a/house/src/front.ts'
s=open(p).read()
old="const top: V2[] = [[3.09, 2.715], [3.2, 2.713], [3.248, 2.7], [3.262, 2.676], [3.262, 2.14], [3.225, 2.075], [3.09, 2.065], [3.09, 2.71]]"
assert old in s
s=s.replace(old,"const top: V2[] = [[3.165, 2.722], [3.23, 2.72], [3.254, 2.712], [3.262, 2.696], [3.262, 2.14], [3.225, 2.075], [3.09, 2.065], [3.165, 2.722]] // the last point is the first one again: only then does the black copy stand up behind the rim")
open(p,'w').write(s)
