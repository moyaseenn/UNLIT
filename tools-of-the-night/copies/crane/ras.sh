#!/bin/bash
# ras.sh name crates pile hook [px]  -> .cache/ras/name.png
cd /Users/yaseenmo/Developer/unlit-try/live/crane
sed -e "s|import { test } from 'vitest'|const test = (_n: string, f: () => void) => f()|" tests/world/zz-raster.test.ts > tests/world/zz-raster.mts
OUT=.cache/ras/$1.ppm CRATES=$2 PILE_=$3 HOOK=$4 PX=${5:-40} node --import ./.cache/ts.mjs tests/world/zz-raster.mts | cut -c1-200
python3 -I - ".cache/ras/$1.ppm" ".cache/ras/$1.png" <<'PY'
import sys,zlib,struct
d=open(sys.argv[1],'rb').read(); i=d.index(b'\n'); h=d[:i].split(); w,hh=int(h[1]),int(h[2]); p=d[i+1:]
raw=b''.join(b'\0'+p[y*w*3:(y+1)*w*3] for y in range(hh))
c=lambda t,b: struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b))
open(sys.argv[2],'wb').write(b'\x89PNG\r\n\x1a\n'+c(b'IHDR',struct.pack('>IIBBBBB',w,hh,8,2,0,0,0))+c(b'IDAT',zlib.compress(raw))+c(b'IEND',b''))
PY
rm -f .cache/ras/$1.ppm tests/world/zz-raster.mts
