# The lantern turns first, and the sign follows it: in a night that comes out right nobody sees the answer before the lantern has said what tonight is.
import re
p='src/stage/scene.ts'; s=open(p).read()
a="""  lanterns(i: number): void {
    this.night = i
    this.hang(this.spec.task.checks[i])
    this.host.board.want(this.goal(i))
"""
b="""  lanterns(i: number, sign = true): void {
    this.night = i
    this.hang(this.spec.task.checks[i])
    if (sign) this.host.board.want(this.goal(i))
"""
assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s)
p='src/stage/floor.ts'; s=open(p).read()
a="""    this.s.lanterns(i)
    this.show(report, i)
    if (spec.ride) host.hooks?.(spec.ride.ends[i]!, spec.ride.ends[i]!)
"""
b="""    // First the lanterns turn and say what tonight is, then the sign answers. Without a lantern there is nothing to wait for.
    const lead = this.fast || !stage.wire.names.length ? 0 : Math.min(260, ms * 0.35)
    this.s.lanterns(i, !lead)
    if (lead) { await this.s.rest(lead, false); host.board.want(this.s.goal(i)) }
    this.show(report, i)
    if (spec.ride) host.hooks?.(spec.ride.ends[i]!, spec.ride.ends[i]!)
"""
assert s.count(a)==1; s=s.replace(a,b)
a="""    await this.s.rest(this.fast ? 40 : spec.queue || spec.ride ? ms * 1.5 : ms, false)
"""
b="""    await this.s.rest(this.fast ? 40 : (spec.queue || spec.ride ? ms * 1.5 : ms) - lead, false)
"""
assert s.count(a)==1; s=s.replace(a,b); open(p,'w').write(s)
