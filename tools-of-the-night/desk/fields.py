import re,glob,os
d='/Users/yaseenmo/Developer/unlit-try/live/deep-one/src/content/town/places/'
for f in sorted(glob.glob(d+'65-*.ts'))+sorted(glob.glob(d+'66-*.ts')):
    t=open(f).read()
    s=re.search(r"shape: '(\w+)'",t)
    c=lambda k:len(re.findall(r'\b'+k+':',t))
    deck=len(re.findall(r"task: '\d",t))
    print(f"{os.path.basename(f)[:-3]:17} frame {c('frame')} shape {s.group(1) if s else '-':7} uses {c('uses')} part {c('part')} moment {c('moment')} another {c('another')} test {c('test')} trap {c('trap')} deck {deck} open {' '.join(re.findall(r'opener: .{0,20}?kind: .(\w+)',t,re.S))}")
