import json
each="""
window.T = (window.T ?? -1/60) + 1/60; const t = window.T, b = world.body, k = keys;
k.left = k.right = k.jump = false; k.up = k.down = false;
const S = (a, c) => t >= a && t < c;
b.feel.speed = t < 6.6 ? 1.15 : 6.5;
if (S(2.6, 6.6) || S(6.6, 9.0)) k.right = true;            // walk, then run
if (S(10.6, 11.05)) k.right = true;                           // off again
if (S(11.05, 11.75)) k.left = true;                            // turn round in the run
if (S(11.75, 14.0)) k.right = true;                           // and back
if (S(12.75, 13.1)) k.jump = true;                           // over it
if (S(15.6, 15.82)) k.jump = true;                           // a jump on the spot
world.raise = S(17.6, 18.8) ? 1 : 0;
"""
cam="""
const W = world, b = W.body, dt = 1/30, st = W.island.strip; const want = b.x + b.vx * 0.2 + b.face * 0.42;
window.cx = window.cx === undefined ? want : cx + (want - cx) * (1 - Math.exp(-dt * 5.5));
const gy = st.ground(b.x), up = Math.max(0, b.y - gy); window.cy = window.cy === undefined ? gy + 0.9 : cy + (gy + 0.9 + up * 0.95 - cy) * (1 - Math.exp(-dt * 10));
const f = st.frame(cx), lane = 0.9, d = 5.5, c = W.camera, px = f.x + f.tz * lane, pz = f.z - f.tx * lane;
const g = W.kid.group.position, q = st.frame(b.x), side = Math.sign((g.x - q.x) * f.tz - (g.z - q.z) * f.tx) || 1;
c.position.set(px + SIDE[0] * f.tz * d, cy + 0.12, pz - SIDE[0] * f.tx * d); c.fov = 25; c.updateProjectionMatrix(); c.lookAt(px, cy, pz); c.updateMatrixWorld(); W.ink.render(W.scene, c, W.town, W.walk.s, W.clock)
"""
json.dump({"page":"paint&lit=all&s=68","size":[1280,720],"wait":1500,
 "pre":"const W=world,st=W.island.strip,f=st.frame(W.body.x),c=W.camera.position;window.SIDE=[((c.x-f.x)*f.tz-(c.z-f.z)*f.tx)>0?1:-1];return {x:W.body.x,side:SIDE,lots:st.lots.map(l=>[l.id??'',+l.s.toFixed(1)]).slice(0,9)}",
 "shots":[{"run":1.0},{"film":"/private/tmp/claude-501/s/257038339302/scratchpad/our-girl-1.mp4","fps":30,"seconds":20,"each":each.replace('\n',' ').replace('// walk, then run','').replace('// off again','').replace('// turn round in the run','').replace('// and back','').replace('// over it','').replace('// a jump on the spot',''),"cam":cam.replace('\n',' ')}]},open('film1.json','w'))
