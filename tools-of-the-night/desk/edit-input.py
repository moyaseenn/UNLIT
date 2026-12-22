import sys
p='/Users/yaseenmo/Developer/unlit-try/live/smooth/src/game/input.ts'
s=open(p).read()
def sub(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{s.count(a)} times: '+a[:90])
    s=s.replace(a,b)
sub("""  private down = new Set<string>()
  private mouse""","""  private down = new Set<string>()
  /** Pressed since the last picture. A quick tap fits between two pictures of a slow computer, and it has to count all the same. */
  private fresh = new Set<string>()
  /** the way that was pressed last. Whoever turns round fast has both keys down for a moment, and means the new one */
  private last: 'left' | 'right' = 'right'
  private mouse""")
sub("""      this.onTouch('key')
      if (!this.free || e.metaKey || e.ctrlKey || e.altKey) return
      if (MAP[e.code]) { e.preventDefault(); this.down.add(e.code); this.moved = true }
      else if""","""      this.onTouch('key')
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const wants = MAP[e.code]
      // An arrow that's pressed while a program is still closing counts too: she runs in the moment she's free.
      if (!this.free) { if (wants && WAYS.has(e.code) && !typing(e.target)) { this.down.add(e.code); if (!e.repeat) this.last = wants[0] as 'left' | 'right' } return }
      if (wants) {
        e.preventDefault(); this.down.add(e.code); this.moved = true; if (e.repeat) return
        this.fresh.add(e.code); if (wants[0] === 'left' || wants[0] === 'right') this.last = wants[0]
      }
      else if""")
sub("""    addEventListener('keyup', e => this.down.delete(e.code))
    addEventListener('blur', () => { this.down.clear(); this.mouse = null })
""","""    addEventListener('keyup', e => { if (e.key === 'Meta') this.down.clear(); else this.down.delete(e.code) }) // while the command key is down a Mac never says that another key came up
    addEventListener('blur', () => { this.down.clear(); this.fresh.clear(); this.mouse = null })
""")
sub("""    const k = this.keys
    k.left = k.right = k.up = k.down = k.jump = false
    if (push) return Object.assign(k, push)
    if (!this.free) return k
    for (const code of this.down) for (const want of MAP[code] ?? []) k[want] = true
""","""    const k = this.keys
    k.left = k.right = k.up = k.down = k.jump = k.anew = false
    if (push || !this.free) { this.fresh.clear(); return push ? Object.assign(k, push) : k }
    for (const code of this.down) for (const want of MAP[code] ?? []) k[want] = true
    for (const code of this.fresh) for (const want of MAP[code] ?? []) { k[want] = true; if (want === 'jump') k.anew = true }
    this.fresh.clear()
    if (k.left && k.right) k[this.last === 'left' ? 'right' : 'left'] = false
""")
sub("""  /** Forget what is held, for instance when a program opens. */
  let(): void { this.down.clear(); this.mouse = null }
""","""  /** Forget what is held, for instance when a program opens. Only the arrows stay: whoever still holds one still wants to go there. */
  let(): void { for (const code of [...this.down]) if (!WAYS.has(code)) this.down.delete(code); this.fresh.clear(); this.mouse = null }
""")
sub("""const MAP: Record<string, (keyof Keys)[]> = {""","""const MAP: Record<string, ('left' | 'right' | 'up' | 'down' | 'jump')[]> = {""")
sub("""  Space: ['jump'],
}
""","""  Space: ['jump'],
}
/** the keys that only say where to go */
const WAYS = new Set(Object.keys(MAP).filter(code => MAP[code]![0] === 'left' || MAP[code]![0] === 'right'))
/** is somebody writing there? */
const typing = (t: EventTarget | null): boolean => t instanceof HTMLElement && (t.isContentEditable || t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement)
""")
open(p,'w').write(s); print('ok')
