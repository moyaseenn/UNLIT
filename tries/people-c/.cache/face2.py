import re
f='src/world/folk/face.ts'; s=open(f).read()
def m(name, body):
    global s
    s2=re.sub(r"  "+name+r": mood\(\{.*?\}\),", "  "+name+": mood({ "+body+" }),", s, count=1)
    if s2==s: print('no mood',name)
    s=s2
m('kind',"up: [0.95, 0.95], low: [0.82, 0.82], lift: [0.045, 0.045], turn: [-0.07, -0.07], w: 1.14, smile: 0.85, warm: 1")
m('smile',"up: [0.92, 0.92], low: [0.60, 0.60], lift: [0.09, 0.09], w: 1.32, smile: 1.25, warm: 1.2, laugh: 0.4")
m('beam',"up: [0, 0], low: [0.3, 0.3], lift: [0.15, 0.15], turn: [-0.06, -0.06], w: 1.44, open: 0.34, smile: 1.15, round: 0.75, teeth: 1, tongue: 0.6, laugh: 1, warm: 1.5")
m('grin',"up: [1, 1], low: [0.62, 0.62], lift: [0.14, 0.09], w: 1.46, open: 0.25, smile: 1.15, round: 0.7, teeth: 1, tongue: 0.4, laugh: 0.5, warm: 1.35, big: 1.04")
m('proud',"up: [0, 0], low: [1, 1], lift: [0.17, 0.17], turn: [-0.12, -0.12], w: 1.05, smile: 0.95, laugh: 0, warm: 1.2")
m('oh',"up: [1.12, 1.12], lift: [0.18, 0.18], turn: [-0.10, -0.10], w: 0.46, open: 0.20, smile: 0, round: 1, wide: 0.90, big: 1.08")
m('gasp',"up: [1.3, 1.3], low: [1.08, 1.08], lift: [0.27, 0.27], turn: [-0.26, -0.26], w: 0.78, open: 0.52, smile: -0.1, round: 1, teeth: 0.4, tongue: 0.3, wide: 0.62, big: 1.20")
m('unsure',"up: [0.84, 1.08], turn: [-0.40, 0.06], lift: [-0.01, 0.20], w: 0.8, smile: -0.35, skew: 1.4")
m('sad',"up: [0.70, 0.70], low: [0.92, 0.92], turn: [-0.58, -0.58], lift: [0.06, 0.06], w: 0.88, smile: -1.2, warm: 0.6")
m('stern',"up: [0.62, 0.62], low: [0.82, 0.82], turn: [0.42, 0.42], lift: [-0.10, -0.10], w: 0.92, smile: -0.65, warm: 0.5, big: 0.97")
m('doubt',"up: [0.52, 1.02], low: [0.74, 0.92], turn: [0.36, -0.18], lift: [-0.11, 0.23], w: 0.88, smile: -0.25, skew: 1.3, warm: 0.6")
m('smirk',"up: [0.82, 0.68], low: [0.80, 0.62], turn: [0.14, 0.0], lift: [-0.04, 0.17], w: 1.08, smile: 0.7, skew: 1.8, laugh: 0.3")
m('cold',"up: [0.55, 0.55], low: [0.62, 0.62], turn: [-0.42, -0.42], lift: [0.09, 0.09], w: 1.0, open: 0.13, smile: -0.5, round: 0.35, teeth: 1, warm: 1.8, big: 0.95")
m('think',"up: [0.82, 1.04], turn: [0.24, -0.14], lift: [-0.07, 0.20], w: 0.58, smile: -0.05, skew: -1.2, round: 0.2")
m('busy',"up: [0.78, 0.78], low: [0.76, 0.76], turn: [0.32, 0.32], lift: [-0.08, -0.08], w: 0.66, smile: 0.12, skew: 1.0, big: 0.98")
open(f,'w').write(s)
F={
'nura':"{ eye: [0.41, 0.05, 0.270, 0.270], pupil: 0.44, iris: 0.66, tint: 0, brow: [0.42, 0.63, 0.200, 0.066, 0.085], hair: 1, mouth: [0.0, -0.63, 0.215], blush: 1, age: 1, freckles: 0, lashes: 0, rest: 0.96, bags: 0.8, bushy: 0.9, play: [1.1, 1.05], shade: [0.80, 0.10, 0.92, 0.85] }",
'dov':"{ eye: [0.280, 0.09, 0.190, 0.172], pupil: 0.36, iris: 0.74, tint: 1, brow: [0.290, 0.44, 0.250, 0.050, -0.012], hair: 0, mouth: [0.02, -0.70, 0.20], blush: 0.35, age: 0.55, freckles: 0, lashes: 0, rest: 0.70, cut: { flat: 1, tilt: -0.10, point: 0.25 }, bags: 1, play: [1.25, 0.8], shade: [0.62, 0.10, 0, 1] }",
'wen':"{ eye: [0.365, 0.03, 0.198, 0.285], pupil: 0.50, iris: 0.70, tint: 2, brow: [0.385, 0.62, 0.125, 0.050, 0.05], hair: 4, mouth: [0.0, -0.56, 0.235], blush: 1.1, age: 0, freckles: 1, lashes: 0, rest: 1, gap: 0.017, play: [1.1, 1.15], shade: [0.76, 0.05, 0, 0.8] }",
'tomasz':"{ eye: [0.275, 0.06, 0.096, 0.130], pupil: 0.52, iris: 0.80, tint: 0, brow: [0.330, 0.42, 0.270, 0.125, 0.085], hair: 4, mouth: [0.0, -0.70, 0.20], blush: 1.35, age: 0.35, freckles: 0, lashes: 0, rest: 0.98, cut: { white: 0 }, bushy: 1, bags: 0.7, play: [1.2, 1], shade: [0.70, 0.08, 0, 0.9] }",
'marisol':"{ eye: [0.355, 0.055, 0.222, 0.180], pupil: 0.46, iris: 0.80, tint: 0, brow: [0.365, 0.44, 0.250, 0.092, 0.030], hair: 0, mouth: [0, -0.61, 0.285], blush: 0.8, age: 0.1, freckles: 0, lashes: 1, rest: 0.90, cut: { tilt: 0.17, point: 0.85 }, lips: [0.95, 0.42], play: [1.1, 1.1] }",
'bo':"{ eye: [0.375, 0.04, 0.190, 0.178], pupil: 0.54, iris: 0.86, tint: 0, brow: [0.375, 0.52, 0.170, 0.040, 0.10], hair: 1, mouth: [0, -0.60, 0.270], blush: 1.4, age: 0.75, freckles: 0, lashes: 0.5, rest: 0.95, cheek: 0.52, cut: { tilt: -0.22, point: 0.35 }, bags: 0.5, lips: [0.6, 0.30], play: [1, 1.1] }",
}
for k,v in F.items():
    p=f'src/world/folk/stars/{k}.ts'; t=open(p).read(); t2=re.sub(r"const features: Features = \{.*?\}(?=\n)", lambda _: "const features: Features = "+v, t, count=1)
    if t2==t: print('no features',k)
    open(p,'w').write(t2)
