p='src/content/town/places/65-strings.ts'; s=open(p).read()
a="""  if (!marks) return no('No quote marks on the sign. So who says that, the ship or you?', 'The quotes around the words stay down here. For the sign, `\\\\"` goes in front of the words and behind them.')
"""
assert s.count(a)==1, s.count(a)
s=s.replace(a,"""  // Whoever calls is somebody they made up, so it's asked by that name.
  const who = lines[0]!.trim(), name = who.length < 18 && !/[`"\\\\]/.test(who) ? `\\`${who}\\`` : 'the one who calls'
  if (!marks) return no(`No quote marks on the sign. So who says that, ${name} or you?`, 'The quotes around the words stay down here. For the sign, `\\\\"` goes in front of the words and behind them.')
""")
open(p,'w').write(s)
