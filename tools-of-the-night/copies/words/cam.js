const w = window.game.world
window.T ??= { yaw: 0, pitch: 0, dist: 14, cx: 0, cy: 2.4, fov: 35 }
w.stage = function (i, n, out) {
  const T = window.T, l = this.lot(i), a = (T.yaw * Math.PI) / 180, b = (T.pitch * Math.PI) / 180, H = 3.6
  const e = this.out(l, T.cx + Math.sin(a) * Math.cos(b) * T.dist, n * H + T.cy + Math.sin(b) * T.dist, 1 + Math.cos(a) * Math.cos(b) * T.dist), t = this.out(l, T.cx, n * H + T.cy, 1)
  out.eye.set(...e); out.look.set(...t); out.fov = T.fov
}
export default 1
