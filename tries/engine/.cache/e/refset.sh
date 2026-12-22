# the same eleven views, always at the same moment: bash refset.sh <folder>
cd /Users/yaseenmo/Developer/unlit-try/engine; O=$1; mkdir -p $O
T="what=tower&mine=m1&hold&time=3"
node .cache/e/shots.mjs $O 1600 900 1 "t-game=$T&cam=game&light=lit" "t-dark=$T&cam=game&light=dark&lan=1.2" "t-write=$T&cam=write&floor=1.6&light=lit" "t-writed=$T&cam=write&floor=1.6&light=dark&lan=1.2" "row=what=row&light=half&hold&time=3" "names=what=names&light=lit&hold&time=3" 2>&1 | grep -v calls
node .cache/e/street.mjs $O 1600 900 1 "s-lit=q=5&at=h20&ds=6&lit=all&near=5&paint&hold" "s-dark=q=5&at=h20&ds=6&near=5&paint&hold" "s-old=q=5&at=h20&ds=6&lit=all&near=5&hold" "s-l2=q=2&at=h20&ds=6&lit=all&near=5&paint&hold" "s-l0=q=0&at=h20&ds=6&lit=all&near=5&paint&hold" 2>&1 | grep -v calls
